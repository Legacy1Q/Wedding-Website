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

## Proposed database and access model

| Data | Purpose |
| --- | --- |
| Households and guest records | Stable UUIDs, categories, normalized adult names, and original invitation limits. Represent children by count. |
| RSVP submissions and adult responses | Per-adult attendance and dietary notes, child counts, one contact method, and separate submitted and approved attendance. |
| Review and revision records | Route unmatched, ambiguous, conflicting, or over-limit responses to review. Keep changes auditable. |
| Administrator memberships | Link Supabase Auth users to server-managed permissions. |
| Delivery and sync jobs | Track future Resend delivery and approved Excel updates independently of RSVP storage. |

Place private tables in a schema such as `wedding_private`, outside the Data API’s exposed schemas. In the migrations that create those tables, enable row-level security and grant no access to `anon` or ordinary `authenticated` users. Verify those access rules before loading any real data.

For RSVP intake, an Edge Function will validate the payload, enforce the wedding deadline, rate-limit requests, and reconcile guest names server-side. A server-only database operation should persist the submission and responses atomically. An idempotency key with a unique constraint should protect retries. Matching a name should never authorize an overwrite. Editing will require a verified ownership flow with expiring, single-use tokens or an equivalent verified mechanism.

Admin functions should verify Supabase Auth identity and administrative membership server-side before handling private data. Keep Excel import and export behind that boundary. Allow approved updates to sync to Excel only after import and export work, with the database as the source of truth.

## Repository layout

- `supabase/migrations/` holds reviewed SQL migrations for future phases.
- `supabase/functions/` holds server-only TypeScript Edge Functions when endpoints are added.
- `supabase/config.toml` gives the CLI a project layout and lists only the public schema for the local Data API.

Next, add and test the private schema, constraints, and access rules against a disposable local or development Supabase project using fictional data.
