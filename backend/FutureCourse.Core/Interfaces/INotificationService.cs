namespace FutureCourse.Core.Interfaces;

public interface INotificationService
{
    Task<IEnumerable<object>> GetNotificationsAsync(int userId);
    Task<int> GetUnreadCountAsync(int userId);
    Task MarkAsReadAsync(int id, int userId);
    Task MarkAllAsReadAsync(int userId);
}
