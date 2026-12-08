# Wedding API foundation

The existing React, TypeScript, and Vite application stays at the repository root. `backend/Wedding.Api` is a single ASP.NET Core application targeting .NET 10 LTS. `backend/Wedding.Api.Tests` runs in-process HTTP integration tests with xUnit. The API uses Npgsql for PostgreSQL connectivity and EF Core for the data model and migrations.

## Run locally on Windows

Install the .NET 10 SDK. In PowerShell at the repository root, run:

```powershell
dotnet --version
dotnet test backend/Wedding.slnx
$env:ASPNETCORE_ENVIRONMENT = 'Development'
dotnet run --project backend/Wedding.Api -- --urls http://localhost:5080
```

Use a second PowerShell window to check the API:

```powershell
curl.exe -i http://localhost:5080/health/live
curl.exe -i http://localhost:5080/health/ready
```

| Endpoint | Expected behavior |
| --- | --- |
| `GET /health/live` | Returns HTTP 200 when the API is running, including without a database. |
| `GET /health/ready` | Returns HTTP 200 when PostgreSQL responds to a connectivity check, or HTTP 503 if it is missing or unavailable. |
| `GET /openapi/v1.json` | Returns the OpenAPI document in Development. |

### Optional local PostgreSQL check

If you already have a local PostgreSQL instance, use its connection string. Otherwise, with Docker running, you can start a disposable database from PowerShell:

```powershell
$env:POSTGRES_PASSWORD = [guid]::NewGuid().ToString('N')
docker run --rm --name wedding-postgres-dev -e POSTGRES_PASSWORD -e POSTGRES_DB=wedding_dev -p 127.0.0.1:5432:5432 -d postgres:17-alpine
$env:ConnectionStrings__Wedding = "Host=127.0.0.1;Port=5432;Database=wedding_dev;Username=postgres;Password=$env:POSTGRES_PASSWORD"
$env:ASPNETCORE_ENVIRONMENT = 'Development'
dotnet run --project backend/Wedding.Api -- --urls http://localhost:5080
```

If the API is already running, stop it with Ctrl+C before applying the migration from the same PowerShell window where you set the connection string:

```powershell
dotnet tool restore
dotnet ef database update --project backend/Wedding.Api
dotnet run --project backend/Wedding.Api -- --urls http://localhost:5000
```

Open `http://localhost:5000/health/ready` once the API is listening. The connection can also be supplied through ASP.NET Core user secrets under `ConnectionStrings:Wedding`. Supply production credentials through the eventual host’s secrets mechanism. Keep real connection strings and guest data out of Git. To stop the disposable database, run `docker stop wedding-postgres-dev`.

Development CORS allows the Vite defaults `http://localhost:5173` and `http://127.0.0.1:5173`. Update `Cors:AllowedOrigins` in `Wedding.Api/appsettings.Development.json` if your Vite origin differs. The policy currently allows reads and is only enabled in Development. Use HTTPS on the production host.

## Integration direction

- **Public API.** A later `POST /api/v1/rsvps` will accept name-based submissions and acknowledge them after persistence. The current site still uses its in-memory RSVP simulation.
- **Private API.** Keep guest import, export, and review under authenticated admin routes such as `/api/v1/admin`. Reconcile submitted names server-side. Use stable guest and household IDs, and review ambiguous or unmatched responses before approval.
- **Source of truth.** PostgreSQL will own the guest list and RSVP history. Excel import and export come before automatic synchronization. Choose the Microsoft integration after confirming workbook storage and account capabilities.
- **Configuration and delivery.** Define the server-side wedding time zone and deadline before accepting real submissions. Email, secure modification links, Excel sync, and production hosting are subsequent phases.

## Database schema

The initial migration creates categories and subcategories, household invitations, invited adults, RSVP submissions and adult responses, review records, and synchronization and email job tables. The only seeded rows are Church, Friends, and Family.

- **Invitations.** UUIDs identify households and adults. The original invitation total is separate from the adult and child limits, which can stay unknown until those counts are verified. Children are represented by counts.
- **Responses.** An unmatched submission can be stored without an invitation ID. Each submission stores one contact method. Approved counts are separate from reported attendance. A partial unique index permits only one approved response per invitation while allowing other submissions to be reviewed.
- **Later integrations.** Matching, approval, invitation-limit validation across records, and updates to modification timestamps belong in application services. Job tables prepare for email and Excel processing.

Apply migrations explicitly with EF Core. API startup never applies migrations automatically, and `/health/ready` checks connectivity only. To verify model and migration alignment, run `dotnet ef migrations has-pending-model-changes --project backend/Wedding.Api`.
