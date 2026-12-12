import unittest

from apply import build_plan
from preview import GuestRow, group_guests


def guest(number, first, *, group="", count=1, status="Pending", issues=None):
    return GuestRow(number, first, "Fixture", "Family", "Sample", group, count,
                    "Pending", status, "No", issues or [])


class ApplyPlanTests(unittest.TestCase):
    def test_groups_row_counts_without_inventing_named_guests(self):
        records = [guest(2, "One", group="A", count=2), guest(3, "Two", group="A")]
        plan, skipped = build_plan(group_guests(records))
        self.assertFalse(skipped)
        self.assertEqual(plan[0].count, 3)
        self.assertEqual(len(plan[0].adults), 2)

    def test_holds_the_whole_household_if_one_row_needs_review(self):
        records = [guest(2, "One", group="A"), guest(3, "Two", group="A", issues=["Review"])]
        plan, skipped = build_plan(group_guests(records))
        self.assertFalse(plan)
        self.assertEqual(len(skipped[0].rows), 2)

    def test_ids_survive_row_reordering(self):
        records = [guest(2, "One"), guest(3, "Two", group="A"), guest(4, "Three", group="A")]
        first, _ = build_plan(group_guests(records))
        second, _ = build_plan(group_guests(list(reversed(records))))
        seats = lambda plan: {entry.id: {adult[0] for adult in entry.adults} for entry in plan}
        self.assertEqual(seats(first), seats(second))

    def test_holds_households_with_conflicting_invitation_statuses(self):
        records = [guest(2, "One", group="A"), guest(3, "Two", group="A", status="Sent")]
        plan, skipped = build_plan(group_guests(records))
        self.assertFalse(plan)
        self.assertIn("Grouped rows disagree on Invitation Status.", skipped[0].issues)


if __name__ == "__main__":
    unittest.main()
