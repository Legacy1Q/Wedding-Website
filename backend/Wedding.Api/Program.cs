using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Npgsql;
using Wedding.Api.Data;
using Wedding.Api.Health;

const string developmentCors = "DevelopmentFrontend";
const string readinessTag = "readiness";

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks().AddCheck<PostgresHealthCheck>(
    "postgresql", tags: [readinessTag], timeout: TimeSpan.FromSeconds(3));

var connectionString = builder.Configuration.GetConnectionString("Wedding");
if (!string.IsNullOrWhiteSpace(connectionString))
    builder.Services.AddSingleton(_ => NpgsqlDataSource.Create(connectionString));

builder.Services.AddDbContext<WeddingDbContext>((services, options) =>
{
    var dataSource = services.GetService<NpgsqlDataSource>();
    if (dataSource is null)
        options.UseNpgsql(); // Allows design-time model inspection without credentials.
    else
        options.UseNpgsql(dataSource);
});

if (builder.Environment.IsDevelopment())
{
    var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
    builder.Services.AddCors(options => options.AddPolicy(developmentCors, policy =>
        policy.WithOrigins(allowedOrigins).WithMethods("GET", "HEAD")));
}

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.UseCors(developmentCors);
    app.MapOpenApi();
}

var health = app.MapGroup("/health").WithTags("Health");

health.MapGet("/live", () => TypedResults.Ok(new HealthResponse("healthy")))
    .WithSummary("Check whether the API process is responding.");

health.MapGet("/ready", async (HealthCheckService checks, CancellationToken cancellationToken) =>
{
    var report = await checks.CheckHealthAsync(
        registration => registration.Tags.Contains(readinessTag), cancellationToken);
    var healthy = report.Status == HealthStatus.Healthy;
    return Results.Json(
        new HealthResponse(healthy ? "healthy" : "unavailable"),
        statusCode: healthy ? StatusCodes.Status200OK : StatusCodes.Status503ServiceUnavailable);
})
    .Produces<HealthResponse>(StatusCodes.Status200OK)
    .Produces<HealthResponse>(StatusCodes.Status503ServiceUnavailable)
    .WithSummary("Check whether PostgreSQL is configured and reachable.");

app.Run();

internal sealed record HealthResponse(string Status);

// Exposes the entry point to the API integration tests.
public partial class Program { }
