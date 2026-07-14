using FutureCourse.Core.Entities;

namespace FutureCourse.Core.Interfaces;

public interface INotificationRepository
{
    Task<IEnumerable<Notification>> GetByUserAsync(int userId, int limit = 20);
    Task<int> GetUnreadCountAsync(int userId);
    Task CreateAsync(Notification notification);
    Task MarkAsReadAsync(int id, int userId);
    Task MarkAllAsReadAsync(int userId);
}
