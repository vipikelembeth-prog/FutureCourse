using FutureCourse.Application.Services;
using FutureCourse.Core.DTOs.Metrics;
using FutureCourse.Core.Interfaces;
using Xunit;

namespace FutureCourse.Tests;

public class FakeApiMetricsStore : IApiMetricsStore
{
    private readonly List<ApiMetricEntry> _entries = new();

    public void Add(ApiMetricEntry entry) => _entries.Add(entry);

    public void Record(ApiMetricEntry entry) => _entries.Add(entry);

    public IReadOnlyList<ApiMetricEntry> GetRecent(int count) => _entries.TakeLast(count).ToList();

    public IReadOnlyList<ApiMetricEntry> GetSince(DateTime sinceUtc) =>
        _entries.Where(e => e.TimestampUtc >= sinceUtc).ToList();
}

public class MetricsServiceTests
{
    [Fact]
    public void GetSummary_NoRequests_ReturnsZeroedSummary()
    {
        var service = new MetricsService(new FakeApiMetricsStore());

        var summary = service.GetSummary(15);

        Assert.Equal(0, summary.TotalRequests);
        Assert.Equal(0, summary.AvgResponseMs);
        Assert.Equal(0, summary.ErrorRatePercent);
    }

    [Fact]
    public void GetSummary_ComputesAverageAndErrorRate()
    {
        var store = new FakeApiMetricsStore();
        var now = DateTime.UtcNow;
        store.Add(new ApiMetricEntry("GET", "/api/a", 200, 100, now));
        store.Add(new ApiMetricEntry("GET", "/api/a", 200, 200, now));
        store.Add(new ApiMetricEntry("GET", "/api/a", 500, 300, now));
        store.Add(new ApiMetricEntry("GET", "/api/a", 200, 400, now));

        var summary = new MetricsService(store).GetSummary(15);

        Assert.Equal(4, summary.TotalRequests);
        Assert.Equal(250, summary.AvgResponseMs);
        Assert.Equal(25, summary.ErrorRatePercent);
    }

    [Fact]
    public void GetSummary_P95_PicksHighEndValue()
    {
        var store = new FakeApiMetricsStore();
        var now = DateTime.UtcNow;
        for (int i = 1; i <= 20; i++)
        {
            store.Add(new ApiMetricEntry("GET", "/api/a", 200, i, now));
        }

        var summary = new MetricsService(store).GetSummary(15);

        Assert.Equal(19, summary.P95ResponseMs);
    }

    [Fact]
    public void GetSummary_ExcludesEntriesOutsideWindow()
    {
        var store = new FakeApiMetricsStore();
        var now = DateTime.UtcNow;
        store.Add(new ApiMetricEntry("GET", "/api/old", 200, 999, now.AddMinutes(-30)));
        store.Add(new ApiMetricEntry("GET", "/api/new", 200, 100, now));

        var summary = new MetricsService(store).GetSummary(15);

        Assert.Equal(1, summary.TotalRequests);
        Assert.Equal(100, summary.AvgResponseMs);
    }

    [Fact]
    public void GetEndpointStats_GroupsByMethodAndEndpoint()
    {
        var store = new FakeApiMetricsStore();
        var now = DateTime.UtcNow;
        store.Add(new ApiMetricEntry("GET", "/api/a", 200, 100, now));
        store.Add(new ApiMetricEntry("GET", "/api/a", 200, 300, now));
        store.Add(new ApiMetricEntry("POST", "/api/a", 200, 500, now));
        store.Add(new ApiMetricEntry("GET", "/api/b", 500, 50, now));

        var stats = new MetricsService(store).GetEndpointStats(15);

        Assert.Equal(3, stats.Count);

        var getA = stats.Single(s => s.Method == "GET" && s.Endpoint == "/api/a");
        Assert.Equal(2, getA.Count);
        Assert.Equal(200, getA.AvgMs);
        Assert.Equal(0, getA.ErrorCount);

        var getB = stats.Single(s => s.Method == "GET" && s.Endpoint == "/api/b");
        Assert.Equal(1, getB.ErrorCount);
    }
}
