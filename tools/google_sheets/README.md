# Private Google Sheets RSVP synchronization

Use a fresh Supabase development project and a private Google Sheets copy with fictional guests for the first test.

## Tracker mapping

Both inspected workbooks contain **Dashboard**, **Guest List**, and **Categories**. The Excel guest table starts at A1 and its last-name header is **Column 1** in the original and **Last Name** in the test file. The script accepts either. It preserves the existing tabs, legacy RSVP status column, formulas, and conditional formatting. After the Excel conversion, verify the dashboard formulas, table/filter range, and formatting in Google Sheets. Excel macros and Excel-specific formulas may require separate conversion work.

| Guest List column | Supabase use |
| --- | --- |
| First Name and Last Name (or Column 1) | Matchable adult names only for entries explicitly marked Adult |
| Category and Subcategory | Household classification |
| Invited Count | Positive row contribution. The household allowance is the sum of its rows |
| Plus One? | Stored row flag. Already-invited additional people belong in Invited Count |
| Household / Group | Group label used to seed a stable household ID and group new rows |
| Invitation Status | Invitation state |
| Sync Guest ID | Permanent row UUID, also the invited adult ID on Adult rows |
| Sync Household ID | Permanent household UUID shared by all rows for that invitation |
| Sync Person Type | Enter **Adult** for a named adult or **Count only** for an allowance row that does not identify a matchable adult |

An Adult row can include additional people in its Invited Count. The sync leaves the adult/child allowance split unknown. Add a named RSVP adult as a separate Adult row and adjust existing count-only allowances if those people were already counted. Keep household labels, category/subcategory, and invitation status consistent across grouped rows. Names may recur in different households. The log flags that ambiguity, and the RSVP matcher handles it at submission time.

**RSVP Responses** contains a summary row per submission and individual adult rows. Household rows carry submitted counts, approved total when approved, child dietary details, submitted contact, and update time. Adult rows carry submitted attendance, dietary restrictions, the submitted guest name, and the matched guest UUID if available. The submitted name appears even when the response has no match. Repeat or reviewed submissions remain separate records. **Sync Log** records outcomes, counts, and conflict codes.

For an existing tracker, apply `20261231000000_sheet_rsvp_submitted_guest_names.sql` to the linked Supabase project, replace the Apps Script code with the updated `Code.js`, then run `syncTracker`. It appends **Submitted Guest Name** and backfills existing adult rows by their sync keys. Keep the existing Script properties, trigger, and response headers. The existing Edge Functions use the updated export automatically.

## Supabase setup

Link the CLI to a fresh development project. From the repository root in Windows PowerShell:

```powershell
npx.cmd --yes supabase db push --remote --dry-run
npx.cmd --yes supabase db push --remote
npx.cmd --yes supabase functions deploy sheet-guest-import
npx.cmd --yes supabase functions deploy sheet-rsvp-export
```

This includes migration `20261222000000_google_sheets_sync.sql`. Set these values in **Supabase → Edge Functions → Secrets**:

- **SHEETS_SYNC_TOKEN** — Generate a unique random secret of at least 32 characters with your password manager.
- **SHEETS_SPREADSHEET_ID** — ID of the private fictional Google Sheets file between `/d/` and `/edit` in its URL.

The two routes use the dedicated token with their own server-side authorization. Server-side functions alone use Supabase’s service-role credential. Store the dedicated token in Apps Script properties and Supabase secrets. Keep the Apps Script project private and share the spreadsheet only with people who should see the guest and RSVP data.

The importer stops if the destination contains previously imported invitations. Excel's former importer derived IDs from names. A separately reconciled handoff is required to preserve existing household and RSVP links. Use a fresh development project for these tests.

## Standalone Apps Script setup

1. Create a private project at `script.google.com` using the account that will own the scheduled trigger and can edit the tracker.
2. Paste `Code.js` into the editor. Add the **Google Sheets API** under **Services**, or use the supplied `appsscript.json` manifest. For a standard Google Cloud project, enable the Sheets API there too.
3. In **Project Settings → Script properties**, set `SPREADSHEET_ID` to your fictional tracker ID, `SUPABASE_URL` to your dev project URL, and `SHEETS_SYNC_TOKEN` to the matching integration token.
4. Run `setupTracker` and authorize access. It appends the three sync headers in **Guest List**, creates the response and log tabs, and installs the five response status colors. Enter the explicit person type for each fictional row.
5. Run `syncTracker` manually. Review **Sync Log** and the private database tables. Once manual testing passes, run `installSyncTrigger` once from the project's owner account. Check **Triggers** for a single five-minute time-driven trigger. The same `syncTracker` function runs manually and on schedule.
6. When sorting **Guest List**, include all three sync columns in the sort range. Avoid sorting or editing the sheet while a run is assigning IDs to new rows. Script locking prevents overlapping script runs. Google Sheets has no conditional write that can lock human edits while assigning IDs.

## Fictional acceptance checks

- Start with two Adult rows and a Count only row. Verify the household allowance equals the sum, the plus-one flag adds zero people, and only the two adults are matchable.
- Add a new household and add a named adult to an existing household. Sort complete rows and rerun the sync. Verify the old IDs and RSVP associations remain unchanged. Correct an adult's name and verify the same guest UUID.
- Submit a fictional RSVP with one accepted adult, one declined adult and child information through the existing live form. Verify private export counts, individual statuses and reviews. After an administrator approves it in the test database, rerun and verify the approved total. Existing live guest RSVP editing is a separate feature. The export refreshes owned fields for the same submission ID if its review or totals change.
- Submit an RSVP for a fictional name before importing it. Add the invitation and verify automatic recheck updates matching metadata for the prior unmatched response. Verify shared adult names in different households are reported and remain distinct.
- Remove a saved row from the fictional tracker and run again. Confirm that no invitation is deleted and writes stop pending restoration of that row. Restore the original row and UUIDs. For a network error or partial export, rerun and verify IDs prevent duplicate entries.
- Try the private endpoints with a missing or wrong credential, and verify a rejection. Never use live guest details for the checks.

This foundation accepts up to 2,000 tracker rows in one invitation snapshot so the database can detect missing rows and conflicting household data before writing. Response exports read pages of 50 submissions, then write sheet updates in batches. Existing sheet imports can be repeated safely. A successful database write can precede a failed Sheets write, and the next run refreshes the same response keys.

Local checks use `node --test supabase/verification/*.test.mjs tools/google_sheets/test-sync.mjs` and the rollback-only SQL in `supabase/verification/sheets_sync.sql` on a disposable migrated PostgreSQL database before the RSVP deadline.
