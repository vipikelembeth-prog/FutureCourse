using FutureCourse.Application.Services;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Enums;
using FutureCourse.Core.Interfaces;

namespace FutureCourse.API.BackgroundServices;

public class MetricsAlertBackgroundService(
    IServiceScopeFactory scopeFactory,
    IConfiguration config,
    ILogger<MetricsAlertBackgroundService> logger) : BackgroundService
{
    private DateTime _lastErrorRateAlertUtc = DateTime.MinValue;
    private DateTime _lastLatencyAlertUtc = DateTime.MinValue;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var checkIntervalSeconds = config.GetValue("Metrics:CheckIntervalSeconds", 60);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CheckAsync();
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Metrics alert check failed");
            }

            await Task.Delay(TimeSpan.FromSeconds(checkIntervalSeconds), stoppingToken);
        }
    }

    private async Task CheckAsync()
    {
        var windowMinutes = config.GetValue("Metrics:WindowMinutes", 15);
        var errorRateThreshold = config.GetValue("Metrics:ErrorRateAlertPercent", 20.0);
        var p95Threshold = config.GetValue("Metrics:P95AlertMs", 3000.0);
        var cooldownMinutes = config.GetValue("Metrics:CooldownMinutes", 15);

        using var scope = scopeFactory.CreateScope();
        var metricsService = scope.ServiceProvider.GetRequiredService<MetricsService>();
        var summary = metricsService.GetSummary(windowMinutes);

        if (summary.TotalRequests == 0)
        {
            return;
        }

        var now = DateTime.UtcNow;

        if (summary.ErrorRatePercent >= errorRateThreshold && now - _lastErrorRateAlertUtc >= TimeSpan.FromMinutes(cooldownMinutes))
        {
            _lastErrorRateAlertUtc = now;
            await SendAlertAsync(scope, "High API Error Rate",
                $"Error rate is {summary.ErrorRatePercent}% over the last {windowMinutes} minutes (threshold: {errorRateThreshold}%), across {summary.TotalRequests} requests.");
        }

        if (summary.P95ResponseMs >= p95Threshold && now - _lastLatencyAlertUtc >= TimeSpan.FromMinutes(cooldownMinutes))
        {
            _lastLatencyAlertUtc = now;
            await SendAlertAsync(scope, "High API Response Time",
                $"P95 response time is {summary.P95ResponseMs}ms over the last {windowMinutes} minutes (threshold: {p95Threshold}ms).");
        }
    }

    private async Task SendAlertAsync(IServiceScope scope, string title, string message)
    {
        logger.LogWarning("API metrics alert: {Title} - {Message}", title, message);

        var userRepo = scope.ServiceProvider.GetRequiredService<IUserRepository>();
        var notificationRepo = scope.ServiceProvider.GetRequiredService<INotificationRepository>();
        var emailService = scope.ServiceProvider.GetRequiredService<IEmailService>();

        var admins = await userRepo.GetByRoleAsync(UserRole.Admin);

        foreach (var admin in admins)
        {
            await notificationRepo.CreateAsync(new Notification
            {
                UserId = admin.Id,
                Title = title,
                Message = message,
                Type = "warning"
            });
        }

        var adminEmail = config["Notifications:AdminEmail"];
        if (!string.IsNullOrWhiteSpace(adminEmail))
        {
            await emailService.SendMetricsAlertAsync(adminEmail, title, message);
        }
    }
}
