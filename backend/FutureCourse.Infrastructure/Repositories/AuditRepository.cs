using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Infrastructure.Repositories;

public class AuditRepository(AppDbContext db, ILogger<AuditRepository> logger) : IAuditRepository
{
    public async Task LogAsync(AuditLog log)
    {
        db.AuditLogs.Add(log);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error writing audit log for action {Action} on {EntityName} {EntityId}",
                log.Action, log.EntityName, log.EntityId);
            throw;
        }
    }

    public async Task<IEnumerable<AuditLog>> GetRecentAsync(int count = 10) =>
        await db.AuditLogs.OrderByDescending(a => a.CreatedAt).Take(count).ToListAsync();
}
