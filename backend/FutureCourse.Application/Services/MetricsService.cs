using FutureCourse.Core.DTOs.Metrics;
using FutureCourse.Core.Interfaces;

namespace FutureCourse.Application.Services;

public class MetricsService(IApiMetricsStore metricsStore)
{
    public ApiMetricsSummaryDto GetSummary(int windowMinutes)
    {
        var entries = metricsStore.GetSince(DateTime.UtcNow.AddMinutes(-windowMinutes));
        if (entries.Count == 0)
        {
            return new ApiMetricsSummaryDto(0, 0, 0, 0, 0);
        }

        var durations = entries.Select(e => e.DurationMs).OrderBy(d => d).ToList();
        var errorCount = entries.Count(e => e.StatusCode >= 500);

        return new ApiMetricsSummaryDto(
            TotalRequests: entries.Count,
            AvgResponseMs: Math.Round(durations.Average(), 1),
            P95ResponseMs: Math.Round(Percentile(durations, 0.95), 1),
            ErrorRatePercent: Math.Round(errorCount * 100.0 / entries.Count, 2),
            RequestsPerMinute: Math.Round(entries.Count / (double)windowMinutes, 1));
    }

    public List<ApiEndpointStatDto> GetEndpointStats(int windowMinutes)
    {
        var entries = metricsStore.GetSince(DateTime.UtcNow.AddMinutes(-windowMinutes));

        return entries
            .GroupBy(e => (e.Method, e.Endpoint))
            .Select(g =>
            {
                var durations = g.Select(e => e.DurationMs).OrderBy(d => d).ToList();
                return new ApiEndpointStatDto(
                    Endpoint: g.Key.Endpoint,
                    Method: g.Key.Method,
                    Count: g.Count(),
                    AvgMs: Math.Round(durations.Average(), 1),
                    MinMs: Math.Round(durations.Min(), 1),
                    MaxMs: Math.Round(durations.Max(), 1),
                    P95Ms: Math.Round(Percentile(durations, 0.95), 1),
                    ErrorCount: g.Count(e => e.StatusCode >= 500));
            })
            .OrderByDescending(s => s.Count)
            .ToList();
    }

    public List<ApiMetricPointDto> GetRecentPoints(int count) =>
        metricsStore.GetRecent(count)
            .OrderBy(e => e.TimestampUtc)
            .Select(e => new ApiMetricPointDto(e.TimestampUtc, e.DurationMs, e.StatusCode, e.Endpoint, e.Method))
            .ToList();

    private static double Percentile(List<double> sortedValues, double percentile)
    {
        var index = (int)Math.Ceiling(sortedValues.Count * percentile) - 1;
        return sortedValues[Math.Clamp(index, 0, sortedValues.Count - 1)];
    }
}
