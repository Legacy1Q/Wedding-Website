using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace Wedding.Api.Tests;

public sealed class ApiFoundationTests
{
    [Fact]
    public async Task LivenessIsHealthyWithoutADatabase()
    {
        using var app = CreateApp("Development");
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/health/live");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await AssertHealthStatus(response, "healthy");
    }

    [Fact]
    public async Task ReadinessIsUnavailableWithoutADatabase()
    {
        using var app = CreateApp("Development");
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/health/ready");

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        await AssertHealthStatus(response, "unavailable");
    }

    [Fact]
    public async Task DevelopmentOpenApiDescribesBothHealthEndpoints()
    {
        using var app = CreateApp("Development");
        using var client = app.CreateClient();
        using var response = await client.GetAsync("/openapi/v1.json");

        response.EnsureSuccessStatusCode();
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var paths = document.RootElement.GetProperty("paths");
        Assert.True(paths.TryGetProperty("/health/live", out _));
        Assert.True(paths.TryGetProperty("/health/ready", out _));
    }

    [Theory]
    [InlineData("http://localhost:5173", true)]
    [InlineData("http://127.0.0.1:5173", true)]
    [InlineData("https://unlisted.example", false)]
    public async Task DevelopmentCorsAllowsOnlyConfiguredOrigins(string origin, bool allowed)
    {
        using var app = CreateApp("Development");
        using var client = app.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/health/live");
        request.Headers.Add("Origin", origin);
        using var response = await client.SendAsync(request);

        Assert.Equal(allowed, response.Headers.TryGetValues("Access-Control-Allow-Origin", out var origins));
        if (allowed) Assert.Equal(origin, Assert.Single(origins!));
    }

    [Fact]
    public async Task ProductionDoesNotEnableDevelopmentDocsOrCors()
    {
        using var app = CreateApp("Production");
        using var client = app.CreateClient();
        using var docs = await client.GetAsync("/openapi/v1.json");
        using var request = new HttpRequestMessage(HttpMethod.Get, "/health/live");
        request.Headers.Add("Origin", "http://localhost:5173");
        using var health = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.NotFound, docs.StatusCode);
        Assert.False(health.Headers.Contains("Access-Control-Allow-Origin"));
    }

    private static WebApplicationFactory<Program> CreateApp(string environment) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            builder.ConfigureAppConfiguration((_, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:Wedding"] = "",
                }));
        });

    private static async Task AssertHealthStatus(HttpResponseMessage response, string status)
    {
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var property = Assert.Single(document.RootElement.EnumerateObject());
        Assert.Equal("status", property.Name);
        Assert.Equal(status, property.Value.GetString());
    }
}
