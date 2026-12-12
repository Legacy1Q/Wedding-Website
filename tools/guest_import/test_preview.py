import unittest

from openpyxl import Workbook
from openpyxl.worksheet.table import Table

from preview import OPTIONAL_COLUMNS, REQUIRED_COLUMNS, group_guests, read_guest_table, total_invited


class GuestPreviewTests(unittest.TestCase):
    def workbook(self, rows, headers=None):
        book = Workbook()
        sheet = book.active
        sheet.title = "Guest List"
        sheet.append(headers if headers is not None else (*REQUIRED_COLUMNS, *OPTIONAL_COLUMNS))
        for row in rows:
            sheet.append(row)
        sheet.add_table(Table(displayName="WeddingGuests", ref=f"A1:{sheet.cell(1, sheet.max_column).column_letter}{sheet.max_row}"))
        return book, sheet

    def test_groups_case_insensitively_but_keeps_original_row_counts(self):
        book, _ = self.workbook([
            ["Sample", "Person", "family", "Bride", 1, "One Group"],
            ["Another", "Person", "Family", "Bride", 2, " one  group ", None, None, "Yes"],
            ["Third", "Person", "Friends", "Work", 1, None],
        ])
        guests, outside = read_guest_table(book)
        households = group_guests(guests)
        self.assertFalse(outside)
        self.assertEqual(len(households), 2)
        self.assertEqual(households[0].invited_total, 3)
        self.assertEqual([row.invited_count for row in households[0].rows], [1, 2])
        self.assertEqual(total_invited(households), 4)
        self.assertFalse(households[0].issues)
        self.assertFalse(households[0].rows[1].issues)

    def test_duplicate_names_stay_in_separate_ungrouped_records(self):
        book, _ = self.workbook([
            ["Sample", "Person", "Friends", "School", 1, None],
            [" sample ", "PERSON", "Friends", "Work", 1, None],
        ])
        guests, _ = read_guest_table(book)
        self.assertEqual(len(group_guests(guests)), 2)
        self.assertTrue(all(any("Repeated name" in note for note in guest.issues) for guest in guests))

    def test_formula_count_and_outside_table_data_are_flagged(self):
        book, sheet = self.workbook([["Sample", "Person", "Friends", "School", "=1+1", None]])
        sheet.append(["Outside", "Table", "Friends", "School", 1])
        guests, outside = read_guest_table(book)
        self.assertEqual(outside, [3])
        self.assertIsNone(guests[0].invited_count)
        self.assertIsNone(total_invited(group_guests(guests)))
        self.assertTrue(any("formula" in note for note in guests[0].issues))

    def test_missing_column_fails_explicitly(self):
        book, _ = self.workbook([["Sample"]], headers=["First Name"])
        with self.assertRaisesRegex(ValueError, "Missing WeddingGuests columns"):
            read_guest_table(book)

    def test_legacy_status_and_plus_one_are_retained_for_review(self):
        book, _ = self.workbook([
            ["Sample", "Person", "Friends", "School", 1, None, "Declined", "Accepted", "Yes"],
        ])
        guests, _ = read_guest_table(book)
        row = guests[0]
        self.assertEqual(row.rsvp_status, "Declined")
        self.assertEqual(row.invited_count, 1)
        self.assertTrue(any("Plus One? is Yes, but Invited Count is 1" in note for note in row.issues))
        self.assertTrue(any("Invitation Status" in note for note in row.issues))


if __name__ == "__main__":
    unittest.main()
