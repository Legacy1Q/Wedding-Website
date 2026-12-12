"""Load reviewed households from the master workbook into the private database."""

import argparse
from dataclasses import dataclass
from getpass import getpass
import json
import os
from pathlib import Path
import sys
from uuid import UUID, uuid5

import psycopg

from preview import WORKBOOK_ERRORS, HouseholdPreview, load_guest_workbook, print_preview

IMPORT_NAMESPACE = UUID("e8bf521e-45a4-4b5a-bfad-2e12b4b2dc45")
IMPORT_LOCK = 2761967055251773554
INVITATION_STATUSES = {
    "": "pending", "pending": "pending", "not sent": "pending",
    "sent": "sent", "cancelled": "cancelled", "canceled": "cancelled",
}


class ImportConflict(ValueError):
    """Existing database records differ from the reviewed workbook."""


@dataclass(frozen=True)
class PlannedHousehold:
    id: UUID
    name: str
    category: str
    subcategory: str
    count: int
    status: str
    adults: tuple[tuple[UUID, str, str], ...]


def adult_identity(row):
    return [row.first_name.casefold(), row.last_name.casefold()]


def build_plan(households: list[HouseholdPreview]):
    plan = []
    skipped = []
    for household in households:
        rows = household.rows
        statuses = {INVITATION_STATUSES.get(row.invitation_status.casefold()) for row in rows}
        if None not in statuses and len(statuses) > 1:
            household.issues.append("Grouped rows disagree on Invitation Status.")
        count = household.invited_total
        if count is not None and len(rows) > count:
            household.issues.append("There are more named guests than invited people.")
        if count is None or household.issues or any(row.issues for row in rows):
            skipped.append(household)
            continue

        first = rows[0]
        identity = ["group", first.group.casefold()] if first.group else ["individual", *adult_identity(first)]
        household_id = uuid5(IMPORT_NAMESPACE, json.dumps(identity, ensure_ascii=False))
        adults = tuple(
            (uuid5(household_id, json.dumps(adult_identity(row), ensure_ascii=False)),
             row.first_name, row.last_name)
            for row in rows
        )
        plan.append(PlannedHousehold(household_id, household.name, first.category,
                                     first.subcategory, count, statuses.pop(), adults))
    return plan, skipped


def resolve_group(cursor, household):
    cursor.execute("select id from wedding_private.categories where name = %s", (household.category,))
    category = cursor.fetchone()
    if category is None:
        raise ImportConflict("A workbook category is missing from the database. Check the schema seed data.")
    category_id = category[0]
    cursor.execute("""
        select id from wedding_private.subcategories
        where category_id = %s and lower(name) = lower(%s)
        """, (category_id, household.subcategory))
    matches = cursor.fetchall()
    if len(matches) > 1:
        raise ImportConflict("The database has ambiguous subcategory names. Resolve them before applying.")
    if matches:
        return category_id, matches[0][0]

    cursor.execute("""
        insert into wedding_private.subcategories (category_id, name) values (%s, %s)
        on conflict (category_id, name) do nothing
        returning id
        """, (category_id, household.subcategory))
    inserted = cursor.fetchone()
    if inserted is not None:
        return category_id, inserted[0]
    cursor.execute("""
        select id from wedding_private.subcategories where category_id = %s and name = %s
        """, (category_id, household.subcategory))
    return category_id, cursor.fetchone()[0]


def apply_plan(connection, plan):
    inserted_households = inserted_adults = 0
    with connection.transaction(), connection.cursor() as cursor:
        cursor.execute("select pg_advisory_xact_lock(%s)", (IMPORT_LOCK,))
        cursor.execute("select id from wedding_private.households")
        existing = {row[0] for row in cursor.fetchall()}
        if existing - {household.id for household in plan}:
            raise ImportConflict(
                "Existing households are missing from the reviewed plan. Use the same master workbook "
                "and resolve renamed, removed, or newly flagged households before continuing."
            )

        for household in plan:
            category_id, subcategory_id = resolve_group(cursor, household)
            fields = (household.name, category_id, subcategory_id, household.count, household.status)
            if household.id in existing:
                cursor.execute("""
                    select name, category_id, subcategory_id, original_invited_count, invitation_status
                    from wedding_private.households where id = %s
                    """, (household.id,))
                if cursor.fetchone() != fields:
                    raise ImportConflict("An existing household differs from the workbook. Nothing was applied.")
                cursor.execute("""
                    select id, first_name, last_name from wedding_private.invited_adults where household_id = %s
                    """, (household.id,))
                if set(cursor.fetchall()) != set(household.adults):
                    raise ImportConflict("An existing household has different guest records. Nothing was applied.")
                continue

            cursor.execute("""
                insert into wedding_private.households (
                  id, name, category_id, subcategory_id, original_invited_count, invitation_status
                ) values (%s, %s, %s, %s, %s, %s)
                """, (household.id, *fields))
            cursor.executemany("""
                insert into wedding_private.invited_adults (id, household_id, first_name, last_name)
                values (%s, %s, %s, %s)
                """, [(guest_id, household.id, first, last) for guest_id, first, last in household.adults])
            inserted_households += 1
            inserted_adults += len(household.adults)

    return inserted_households, inserted_adults


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    parser.add_argument("--apply", action="store_true", help="Write the reviewed import plan.")
    parser.add_argument("--named-rows-are-adults", action="store_true",
                        help="Confirm that the workbook's named guest rows represent adults.")
    args = parser.parse_args()
    try:
        households, outside_rows = load_guest_workbook(args.workbook)
    except WORKBOOK_ERRORS as error:
        parser.error(str(error))

    plan, skipped = build_plan(households)
    if not args.apply:
        print_preview(households, outside_rows)
    print(f"Apply plan: {len(plan)} eligible households, {len(skipped)} held for review.")
    if not args.apply:
        return
    if skipped:
        print("Held workbook rows:", ", ".join(str(row.number) for group in skipped for row in group.rows))
    if not args.named_rows_are_adults:
        parser.error("Confirm that all named rows represent adults with --named-rows-are-adults before applying.")
    if outside_rows:
        parser.error("Review the possible guest rows outside WeddingGuests and rerun the preview first.")
    if not plan:
        print("No eligible households to apply.")
        return

    connection_string = os.environ.get("WEDDING_IMPORT_DATABASE_URL")
    if not connection_string:
        if not sys.stdin.isatty():
            parser.error("Run from an interactive terminal or set WEDDING_IMPORT_DATABASE_URL privately.")
        connection_string = getpass("Paste the private PostgreSQL connection string for your development project: ")
    if not connection_string.strip():
        parser.error("A private PostgreSQL connection string is required.")
    try:
        with psycopg.connect(connection_string, connect_timeout=10) as connection:
            households_saved, adults_saved = apply_plan(connection, plan)
    except ImportConflict as error:
        parser.error(str(error))
    except psycopg.Error as error:
        code = f" (SQLSTATE {error.sqlstate})" if error.sqlstate else ""
        parser.error(f"Database import failed{code}. Check the connection, permissions, and private schema.")

    print(f"Saved {households_saved} households and {adults_saved} invited adults. "
          f"{len(plan) - households_saved} households already matched. {len(skipped)} held for review.")


if __name__ == "__main__":
    main()
