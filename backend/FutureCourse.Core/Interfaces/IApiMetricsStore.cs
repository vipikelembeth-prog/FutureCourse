using FutureCourse.Core.DTOs.Metrics;

namespace FutureCourse.Core.Interfaces;

public interface IApiMetricsStore
{
    void Record(ApiMetricEntry entry);
    IReadOnlyList<ApiMetricEntry> GetRecent(int count);
    IReadOnlyList<ApiMetricEntry> GetSince(DateTime sinceUtc);
}
