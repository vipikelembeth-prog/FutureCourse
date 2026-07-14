using FutureCourse.Core.Entities;

namespace FutureCourse.Core.Interfaces;

public interface IAuditRepository
{
    Task LogAsync(AuditLog log);
    Task<IEnumerable<AuditLog>> GetRecentAsync(int count = 10);
}
