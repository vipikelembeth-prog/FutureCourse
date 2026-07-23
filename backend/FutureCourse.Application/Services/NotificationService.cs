using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Application.Services;

public class NotificationService(
    INotificationRepository notificationRepo,
    IAuditRepository auditRepo,
    ILogger<NotificationService> logger) : INotificationService
{
    public async Task<IEnumerable<object>> GetNotificationsAsync(int userId)
    {
        var notifications = await notificationRepo.GetByUserAsync(userId);
        return notifications.Select(n => new
        {
            n.Id,
            n.Title,
            n.Message,
            n.Type,
            n.IsRead,
            n.CreatedAt
        });
    }

    public async Task<int> GetUnreadCountAsync(int userId) =>
        await notificationRepo.GetUnreadCountAsync(userId);

    public async Task MarkAsReadAsync(int id, int userId)
    {
        await notificationRepo.MarkAsReadAsync(id, userId);
        await auditRepo.LogAsync(new AuditLog
        {
            UserId = userId,
            Action = "MarkRead",
            EntityName = "Notification",
            EntityId = id.ToString(),
            Details = $"Notification {id} marked as read"
        });
        logger.LogInformation("User {UserId} marked notification {NotificationId} as read", userId, id);
    }

    public async Task MarkAllAsReadAsync(int userId)
    {
        await notificationRepo.MarkAllAsReadAsync(userId);
        await auditRepo.LogAsync(new AuditLog
        {
            UserId = userId,
            Action = "MarkAllRead",
            EntityName = "Notification",
            EntityId = userId.ToString(),
            Details = $"All notifications marked as read for user {userId}"
        });
        logger.LogInformation("User {UserId} marked all notifications as read", userId);
    }
}
