using System.Diagnostics;
using FutureCourse.Core.DTOs.Metrics;
using FutureCourse.Core.Interfaces;

namespace FutureCourse.API.Middleware;

public class ApiMetricsMiddleware(RequestDelegate next, IApiMetricsStore metricsStore)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var path = context.Request.Path.Value ?? "";
        // "/" is Render's health-check ping — not real user traffic, keep it out of the metrics
        if (path == "/" || path.StartsWith("/swagger", StringComparison.Ordinal) || path.StartsWith("/api/metrics", StringComparison.Ordinal))
        {
            await next(context);
            return;
        }

        var stopwatch = Stopwatch.StartNew();
        try
        {
            await next(context);
        }
        finally
        {
            stopwatch.Stop();
            metricsStore.Record(new ApiMetricEntry(
                context.Request.Method,
                path,
                context.Response.StatusCode,
                stopwatch.Elapsed.TotalMilliseconds,
                DateTime.UtcNow));
        }
    }
}
