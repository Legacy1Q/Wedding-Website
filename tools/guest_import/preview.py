"""Preview the named guest table locally without writing to the workbook or database."""

import argparse
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from zipfile import BadZipFile

from openpyxl import load_workbook
from openpyxl.utils.cell import range_boundaries
from openpyxl.utils.exceptions import InvalidFileException

REQUIRED_COLUMNS = (
    "First Name", "Last Name", "Category", "Subcategory", "Invited Count",
    "Household / Group",
)
OPTIONAL_COLUMNS = ("RSVP Status", "Invitation Status", "Plus One?")
CATEGORIES = {name.casefold(): name for name in ("Church", "Friends", "Family")}


def clean(value):
    return " ".join(str(value).split()) if value is not None else ""


@dataclass
class GuestRow:
    number: int
    first_name: str
    last_name: str
    category: str
    subcategory: str
    group: str
    invited_count: int | None
    rsvp_status: str
    invitation_status: str
    plus_one: str
    issues: list[str] = field(default_factory=list)

    @property
    def name(self):
        return clean(f"{self.first_name} {self.last_name}")


def parse_guest(number, cells):
    issues = []
    values = {}
    for heading, cell in cells.items():
        if cell.data_type in ("f", "e"):
            issues.append(f"{heading} contains a formula or Excel error; enter a plain value.")
        else:
            values[heading] = cell.value

    first = clean(values.get("First Name"))
    last = clean(values.get("Last Name"))
    if not first or not last:
        issues.append("First and last name are both required for a named invitee.")
    elif len(first) > 100 or len(last) > 100:
        issues.append("Each name field must be 100 characters or fewer.")

    category_input = clean(values.get("Category"))
    category = CATEGORIES.get(category_input.casefold())
    if category is None:
        issues.append("Category must be Church, Friends, or Family.")
    if not clean(values.get("Subcategory")):
        issues.append("Subcategory is blank; verify the intended grouping.")

    raw_count = values.get("Invited Count")
    count = None
    if (type(raw_count) in (int, float) and 1 <= raw_count <= 2_147_483_647
            and int(raw_count) == raw_count):
        count = int(raw_count)
    elif isinstance(raw_count, str):
        digits = raw_count.strip().lstrip("0")
        if digits.isascii() and digits.isdigit() and len(digits) <= 10 and int(digits) <= 2_147_483_647:
            count = int(digits)
    if count is None:
        issues.append("Invited Count must be a positive whole number.")

    invitation = clean(values.get("Invitation Status"))
    if invitation.casefold() not in ("", "pending", "not sent", "sent", "cancelled", "canceled"):
        issues.append("Invitation Status needs review; it is distinct from RSVP Status.")
    plus_one = clean(values.get("Plus One?"))
    if plus_one.casefold() not in ("", "yes", "no"):
        issues.append("Plus One? must be Yes or No when provided.")
    elif plus_one.casefold() == "yes" and count == 1:
        issues.append("Plus One? is Yes, but Invited Count is 1. Review the row count.")

    return GuestRow(number, first, last, category or category_input,
                    clean(values.get("Subcategory")), clean(values.get("Household / Group")),
                    count, clean(values.get("RSVP Status")), invitation, plus_one, issues)


def read_guest_table(workbook):
    if "Guest List" not in workbook.sheetnames:
        raise ValueError("The workbook has no Guest List worksheet.")
    sheet = workbook["Guest List"]
    if "WeddingGuests" not in sheet.tables:
        raise ValueError("The Guest List worksheet has no WeddingGuests table.")

    table = sheet.tables["WeddingGuests"]
    left, top, right, bottom = range_boundaries(table.ref)
    if table.headerRowCount == 0:
        raise ValueError("The WeddingGuests table must have a header row.")
    headings = [clean(sheet.cell(top, column).value) for column in range(left, right + 1)]
    expected = {name.casefold(): name for name in (*REQUIRED_COLUMNS, *OPTIONAL_COLUMNS)}
    columns = {}
    for offset, heading in enumerate(headings):
        canonical = expected.get(heading.casefold())
        if canonical is not None:
            if canonical in columns:
                raise ValueError(f"Duplicate column in WeddingGuests: {canonical}.")
            columns[canonical] = left + offset
    missing = [column for column in REQUIRED_COLUMNS if column not in columns]
    if missing:
        raise ValueError(f"Missing WeddingGuests columns: {', '.join(missing)}.")

    data_bottom = bottom - int(bool(table.totalsRowCount or table.totalsRowShown))
    guests = [
        parse_guest(number, {name: sheet.cell(number, column) for name, column in columns.items()})
        for number in range(top + 1, data_bottom + 1)
        if any(clean(sheet.cell(number, column).value) for column in range(left, right + 1))
    ]
    outside_rows = [
        number for number in range(bottom + 1, sheet.max_row + 1)
        if any(clean(sheet.cell(number, column).value) for column in columns.values())
    ]
    return guests, outside_rows


@dataclass
class HouseholdPreview:
    name: str
    rows: list[GuestRow] = field(default_factory=list)
    issues: list[str] = field(default_factory=list)

    @property
    def invited_total(self):
        counts = [row.invited_count for row in self.rows]
        return sum(counts) if all(count is not None for count in counts) else None


def group_guests(guests):
    name_counts = Counter(row.name.casefold() for row in guests if row.first_name and row.last_name)
    households = {}
    for row in guests:
        if row.first_name and row.last_name and name_counts[row.name.casefold()] > 1:
            row.issues.append("Repeated name in the workbook; verify before matching or deduplicating.")
        key = ("group", row.group.casefold()) if row.group else ("row", row.number)
        household = households.setdefault(key, HouseholdPreview(row.group or row.name or f"Row {row.number}"))
        household.rows.append(row)

    for household in households.values():
        categories = {(row.category.casefold(), row.subcategory.casefold()) for row in household.rows}
        if len(categories) > 1:
            household.issues.append("Grouped rows disagree on category or subcategory.")
        total = household.invited_total
        if total is not None and total > 2_147_483_647:
            household.issues.append("Household invited total exceeds the database integer range.")
    return list(households.values())


def total_invited(households):
    counts = [household.invited_total for household in households]
    return sum(counts) if all(count is not None for count in counts) else None


def print_preview(households, outside_rows):
    rows = sum(len(household.rows) for household in households)
    flagged = sum(bool(household.issues or any(row.issues for row in household.rows)) for household in households)
    print("Guest import preview — Guest List / WeddingGuests")
    print(f"{rows} populated rows · {len(households)} household candidates · {flagged} candidates flagged")
    total = total_invited(households)
    if total is None:
        print("Total Invited: unknown until invalid or missing row counts are resolved.")
    else:
        print(f"Total Invited: {total}")
    print("Adult and child invitation limits: unknown (no separate counts in the workbook).")
    if outside_rows:
        print("Ignored possible guest data outside WeddingGuests at rows:",
              ", ".join(str(row) for row in outside_rows))
    for household in households:
        total = household.invited_total
        print(f"\n{household.name} — invited total: {total if total is not None else 'unknown'}")
        for issue in household.issues:
            print(f"  Review: {issue}")
        for row in household.rows:
            print(f"  Row {row.number}: {row.name or '(name missing)'} · "
                  f"{row.category or '(category missing)'} / {row.subcategory or '(subcategory missing)'}")
            print(f"    Invited Count: {row.invited_count if row.invited_count is not None else 'unknown'}"
                  f" · RSVP: {row.rsvp_status or '—'} · Invitation: {row.invitation_status or '—'}"
                  f" · Plus one: {row.plus_one or '—'}")
            for issue in row.issues:
                print(f"    Review: {issue}")
    print("\nPreview only. No records were saved.")


def load_guest_workbook(path):
    if path.suffix.lower() not in (".xlsx", ".xlsm"):
        raise ValueError("Use an .xlsx or .xlsm workbook.")
    workbook = load_workbook(path, data_only=False, keep_vba=False, keep_links=False)
    try:
        guests, outside_rows = read_guest_table(workbook)
        return group_guests(guests), outside_rows
    finally:
        workbook.close()


WORKBOOK_ERRORS = (OSError, ValueError, KeyError, BadZipFile, InvalidFileException)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    args = parser.parse_args()
    try:
        households, outside_rows = load_guest_workbook(args.workbook)
    except WORKBOOK_ERRORS as error:
        parser.error(str(error))
    print_preview(households, outside_rows)


if __name__ == "__main__":
    main()
