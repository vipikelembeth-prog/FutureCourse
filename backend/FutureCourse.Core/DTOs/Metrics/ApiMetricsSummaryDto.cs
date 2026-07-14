namespace FutureCourse.Core.DTOs.Metrics;

public record ApiMetricsSummaryDto(
    int TotalRequests,
    double AvgResponseMs,
    double P95ResponseMs,
    double ErrorRatePercent,
    double RequestsPerMinute);

public record ApiEndpointStatDto(
    string Endpoint,
    string Method,
    int Count,
    double AvgMs,
    double MinMs,
    double MaxMs,
    double P95Ms,
    int ErrorCount);

public record ApiMetricPointDto(DateTime TimestampUtc, double DurationMs, int StatusCode, string Endpoint, string Method);
