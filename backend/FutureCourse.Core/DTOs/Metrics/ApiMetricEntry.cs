namespace FutureCourse.Core.DTOs.Metrics;

public record ApiMetricEntry(string Method, string Endpoint, int StatusCode, double DurationMs, DateTime TimestampUtc);
