# Supabase foundation

The React, TypeScript, and Vite site stays at the repository root. Supabase is the intended backend. The earlier ASP.NET Core work under `backend/` is retained as a reference and is unnecessary for running the site with Supabase.

The current RSVP form holds `RsvpDraft` in React, including per-adult attendance, counts for children, dietary notes, and one household contact method. `src/rsvp/submission.ts` applies the local deadline and simulates a normalized response. Phase 1 leaves that flow in place. The shared client in `src/lib/supabase.ts` initializes on demand and returns `null` if neither environment variable is set.

## Create a development project

1. In the [Supabase Dashboard](https://supabase.com/dashboard), create a development project. Choose a region and store the database password somewhere private.
2. From the project’s Connect panel or API settings, copy the **Project URL** and **Publishable key** beginning with `sb_publishable_`.
3. From the repository root, copy the example and fill in both fields in the local file.

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Install dependencies and start Vite. Restart Vite after changing environment variables.

   ```powershell
   npm.cmd ci
   npm.cmd run dev
   ```

All `VITE_*` values can be included in the browser bundle. Use only the project URL and publishable key here. Keep database credentials, Supabase secret and legacy service-role keys, and provider credentials in server-side configuration. `.env.local` is ignored by Git.

The foundation requires no database tables or deployed functions. Optional CLI linking can be done from the repository root after installing the Supabase CLI. Use the project reference displayed in the dashboard:

```powershell
supabase login
supabase link --project-ref YOUR_PROJECT_REF
```

Linking associates the checkout with the project. Applying migrations and deploying functions are separate operations.

## Database and access model

| Data | Purpose |
| --- | --- |
| Households and guest records | Stable UUIDs, categories, normalized adult names, and original invitation limits. Represent children by count. |
| RSVP submissions and adult responses | Per-adult attendance and dietary notes, child counts, one contact method, and separate submitted and approved attendance. |
| Review and revision records | Route unmatched, ambiguous, conflicting, or over-limit responses to review. Keep changes auditable. |
| Administrator memberships | Link Supabase Auth users to server-managed permissions. |
| Delivery and sync jobs | Track future Resend delivery and approved Excel updates independently of RSVP storage. |

The private tables live in `wedding_private`, outside the Data API’s exposed schemas. The migration enables row-level security with no visitor policies or grants. Verify those access rules in your project before loading any real data.

For RSVP intake, an Edge Function will validate the payload, enforce the wedding deadline, rate-limit requests, and reconcile guest names server-side. A server-only database operation should persist the submission and responses atomically. An idempotency key with a unique constraint should protect retries. Matching a name should never authorize an overwrite. Editing will require a verified ownership flow with expiring, single-use tokens or an equivalent verified mechanism.

Admin functions should verify Supabase Auth identity and administrative membership server-side before handling private data. Keep Excel import and export behind that boundary. Allow approved updates to sync to Excel only after import and export work, with the database as the source of truth.

## Repository layout

- `supabase/migrations/` holds reviewed SQL migrations for future phases.
- `supabase/functions/` holds server-only TypeScript Edge Functions when endpoints are added.
- `supabase/config.toml` gives the CLI a project layout and lists only the public schema for the local Data API.

## Apply the private schema to your development project

Use the project where you verified HTTP 200. These commands can run on Windows with Node.js and npm. The hosted project already runs PostgreSQL, so local Docker and PostgreSQL are unnecessary for this step.

```powershell
npx.cmd --yes supabase login
npx.cmd --yes supabase link --project-ref YOUR_PROJECT_REF
npx.cmd --yes supabase db push --dry-run
npx.cmd --yes supabase db push
```

Run these from the repository root. Replace `YOUR_PROJECT_REF` with the project reference shown in the dashboard, such as the part before `.supabase.co` in your standard project URL. Confirm the dry run lists `20261211000000_private_guest_and_rsvp_schema.sql` and that the linked project is your intended development project before pushing.

In **Table Editor**, select the `wedding_private` schema. The `categories` table should contain Church, Friends, and Family. Keep `wedding_private` out of the project's Data API exposed schemas.

The migration adds seven private tables, enables RLS on each table, revokes visitor and service-role grants, and seeds only the three categories. Adult and child invitation limits can remain unknown when the original workbook only gives a total. The schema separates reported attendance from approved counts and reserves a unique request key for safe retries. The RSVP form still uses its in-memory simulation.

To verify permissions and data constraints locally, run `supabase/verification/private_schema.sql` with `psql -v ON_ERROR_STOP=1 -f supabase/verification/private_schema.sql` as the owner of a disposable migrated database that has the Supabase roles. The script rolls back its fictional data. Guest import, server-side matching, and real RSVP submission come in later phases.

## Preview the Excel guest list

The local preview reads the `WeddingGuests` table on the `Guest List` sheet of an `.xlsx` or `.xlsm` workbook. It sums the Invited Count column for Total Invited and sums the same row counts within each named household. Household / Group only groups records. Plus One? describes a person already included in the row count and never adds to the total. A row marked Yes with a count of one is flagged for review with its source count preserved. The preview also flags repeated names, mixed categories, and questionable statuses. The workbook has no adult/child split, so the preview leaves both limits unknown. The tool ignores macros and does not execute spreadsheet formulas.

From the repository root in PowerShell, with Python 3.10 or newer installed:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r tools/guest_import/requirements.txt
.\.venv\Scripts\python.exe tools/guest_import/preview.py "C:\Path\To\Wedding_Guest_List_Tracker_Test.xlsm"
```

Replace the example path with your workbook's path. The report stays in your terminal and may contain names. Keep the source workbook and any saved preview private and outside the public repository. The preview creates no database records and changes no workbook cells. Tests use fictional in-memory workbooks:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tools/guest_import -v
```

## Apply a reviewed guest list

Use a development project where the private schema migration is already applied. Run the import tool from the repository root. The first command shows the Apply plan and the second writes its eligible households:

```powershell
.\.venv\Scripts\python.exe -m pip install -r tools/guest_import/requirements.txt
.\.venv\Scripts\python.exe tools/guest_import/apply.py "C:\Path\To\Wedding_Guest_List_Tracker_Test.xlsm"
.\.venv\Scripts\python.exe tools/guest_import/apply.py "C:\Path\To\Wedding_Guest_List_Tracker_Test.xlsm" --apply --named-rows-are-adults
```

Use `--named-rows-are-adults` after verifying that the named rows represent adults. The workbook does not contain ages. The importer keeps adult and child invitation limits unknown, preserves the original combined total, and never infers RSVP submissions from the workbook's legacy statuses. Rows flagged for review hold the entire household. Correct them in a private copy and preview again before rerunning Apply.

When prompted, paste the PostgreSQL connection URI for your **development** project from **Supabase → Connect → Session pooler**, with the database password filled in and URL-encoded if needed. The prompt hides the URI. You can also supply it privately as `WEDDING_IMPORT_DATABASE_URL`. This is a database connection URI for the owner, separate from the Vite URL and publishable key. Keep the workbook, connection URI, and preview out of Git.

This first-load tool uses stable IDs for an unchanged master workbook. It applies eligible households in one transaction and reports already-matching households on retries. A later run can add households that were previously held for review. Conflicting existing records and renamed or removed imported households stop the transaction for manual review. Use the same master workbook throughout this process.

In **Table Editor → wedding_private**, check `households` and `invited_adults`. Sum `original_invited_count` for the invited total. Rerun the same Apply command and verify that it reports zero new records.

## Test real RSVP intake in the development project

The next migration adds a server-only database function that stores the submission and its adult responses in one transaction. Retries with the same request ID and payload return the same receipt. A retry with changed details is rejected. New responses stay pending for review and guest matching. The API returns only a receipt, and the database enforces the wedding RSVP deadline in Eastern time.

From the repository root, with your **development** project already linked, review and apply the migration, then deploy the function:

```powershell
npx.cmd --yes supabase db push --remote --dry-run
npx.cmd --yes supabase db push --remote
npx.cmd --yes supabase secrets set "RSVP_ALLOWED_ORIGINS=http://localhost:5173"
npx.cmd --yes supabase functions deploy submit-rsvp
```

Confirm that the terminal targets your development project and lists `20261213000000_rsvp_submission_intake.sql`. Set `RSVP_ALLOWED_ORIGINS` to the exact URL the browser uses. For more than one origin, use a comma-separated list. The Edge Function reads Supabase's server-provided service-role key. The website continues using the publishable key.

Add `VITE_ENABLE_LIVE_RSVP=true` to `.env.local`, then restart Vite with `npm.cmd run dev`. Open `/rsvp`, use a fictional name and an address such as `guest@example.test`, and submit. The page should show a receipt. In **Table Editor → wedding_private**, find that receipt in `rsvp_submissions.id` and check the linked `rsvp_adult_responses` rows. For a new response, both matching and review status should be `pending`.

This deployment is for development testing. The origin list is a browser CORS setting and does not authenticate callers. Leave `VITE_ENABLE_LIVE_RSVP` unset or false to simulate RSVPs in the Vite development server.

Run local Edge handler tests with `node --test supabase/verification/submit-rsvp.test.mjs`.

## Test household matching and private review

Apply `20261213010000_match_rsvps_to_households.sql` to the linked development project with `npx.cmd --yes supabase db push --remote` after checking the dry run. This is a database-only change and uses the existing deployed `submit-rsvp` Edge Function.

Submit a new fictional RSVP using the exact adult names from one of the imported test households. Submit another with a misspelled or extra name. Open Supabase SQL Editor and run this read-only query as a project administrator:

```sql
select submission_id, household_name, matching_status, review_status, reasons
from wedding_private.rsvp_review_queue
order by submitted_at desc;
```

A complete exact-name match within the invitation remains `matched` and `pending`. A missing named guest, cancellation, excess count, or repeat submission is flagged for review. A set of names with no common household remains `unmatched`, and a set that can identify more than one household remains `ambiguous`. Both enter review without a household link. The form returns the same receipt-only confirmation for these outcomes.

Matching never approves a response or changes household limits. A new response cannot overwrite an approval. A retry with the original request ID returns the existing receipt. Previously saved RSVPs remain as they were unless the original request is retried. For this phase, review is through the private Supabase dashboard.

The rollback-only fixture test is in `supabase/verification/rsvp_matching.sql`. Run it as the database owner on a disposable migrated database before the RSVP deadline. It covers exact and ambiguous names, over-limit responses, missing household members, repeat submissions, and public-access restrictions.

## Enable RSVP spam protection in development

1. Create a Cloudflare Turnstile widget in **Managed** mode. Allow `localhost` for development and use a separate widget for your published site.
2. Put the widget's public site key in `.env.local` as `VITE_TURNSTILE_SITE_KEY`. Keep `VITE_ENABLE_LIVE_RSVP=true` and restart Vite.
3. In the linked development project's **Edge Functions → Secrets**, add `TURNSTILE_SECRET_KEY` (the widget secret) and `RSVP_RATE_LIMIT_SECRET` (a unique random secret of at least 32 characters). Check that `RSVP_ALLOWED_ORIGINS` contains the exact Vite origin. Keep the two secrets out of Vite and Git.
4. From the repository root, apply the migration and immediately redeploy the function. The existing live form cannot save during the interval between these two steps.

   ```powershell
   npx.cmd --yes supabase db push --remote --dry-run
   npx.cmd --yes supabase db push --remote
   npx.cmd --yes supabase functions deploy submit-rsvp
   ```

5. Open `/rsvp`, use a fictional household, and complete the bot check at Review. Verify that the receipt appears in `wedding_private.rsvp_submissions`. Each attempt uses a fresh challenge. Retrying an unchanged request after a lost response keeps its original receipt and does not use another quota slot.

The database allows four new submissions per normalized contact per UTC hour and 120 new submissions sitewide per UTC minute. Quota rows contain keyed contact hashes and counts. A database administrator can periodically purge expired rows with `delete from wedding_private.rsvp_rate_windows where expires_at <= now();`.

## Enable RSVPs on the published website

1. Set `VITE_ENABLE_LIVE_RSVP=true`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_TURNSTILE_SITE_KEY` in the hosting provider before building. The production page offers the couple’s contact details if RSVP intake is disabled or its configuration is incomplete.
2. Add the published site’s exact origin to `RSVP_ALLOWED_ORIGINS` and its hostname to the matching Turnstile widget. Use the widget’s secret in Supabase.
3. Open `/rsvp` on the published site. Submit one fictional RSVP and confirm it appears in Supabase and then in the private Google Sheets **RSVP Responses** tab after a sync. Check the scheduled trigger under [Google Sheets synchronization](../tools/google_sheets/README.md).
