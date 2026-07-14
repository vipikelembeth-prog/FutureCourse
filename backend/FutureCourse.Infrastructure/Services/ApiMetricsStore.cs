using System.Collections.Concurrent;
using FutureCourse.Core.DTOs.Metrics;
using FutureCourse.Core.Interfaces;

namespace FutureCourse.Infrastructure.Services;

public class ApiMetricsStore : IApiMetricsStore
{
    private const int MaxEntries = 5000;
    private readonly ConcurrentQueue<ApiMetricEntry> _entries = new();

    public void Record(ApiMetricEntry entry)
    {
        _entries.Enqueue(entry);
        while (_entries.Count > MaxEntries && _entries.TryDequeue(out _)) { }
    }

    public IReadOnlyList<ApiMetricEntry> GetRecent(int count) =>
        _entries.Reverse().Take(count).ToList();

    public IReadOnlyList<ApiMetricEntry> GetSince(DateTime sinceUtc) =>
        _entries.Where(e => e.TimestampUtc >= sinceUtc).ToList();
}
