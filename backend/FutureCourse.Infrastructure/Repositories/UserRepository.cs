using FutureCourse.Core.Entities;
using FutureCourse.Core.Enums;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Infrastructure.Repositories;

public class UserRepository(AppDbContext db, ILogger<UserRepository> logger) : IUserRepository
{
    public async Task<IEnumerable<User>> GetAllAsync() =>
        await db.Users.OrderByDescending(u => u.CreatedAt).ToListAsync();

    public async Task<IEnumerable<User>> GetByStatusAsync(UserStatus status) =>
        await db.Users.Where(u => u.Status == status).ToListAsync();

    public async Task<IEnumerable<User>> GetByRoleAsync(UserRole role) =>
        await db.Users.Where(u => u.Role == role && u.Status == UserStatus.Active).ToListAsync();

    public async Task<User?> GetByIdAsync(int id) =>
        await db.Users.FindAsync(id);

    public async Task<User> UpdateAsync(User user)
    {
        user.UpdatedAt = DateTime.UtcNow;
        db.Users.Update(user);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error updating user {UserId}", user.Id);
            throw;
        }
        return user;
    }

    public async Task<bool> SoftDeleteAsync(int id)
    {
        var user = await db.Users.FindAsync(id);
        if (user is null)
        {
            return false;
        }

        user.IsDeleted = true;
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error soft-deleting user {UserId}", id);
            throw;
        }
        return true;
    }
}
