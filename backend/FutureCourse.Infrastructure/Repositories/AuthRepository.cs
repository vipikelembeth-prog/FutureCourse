using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Infrastructure.Repositories;

public class AuthRepository(AppDbContext db, ILogger<AuthRepository> logger) : IAuthRepository
{
    public async Task<User?> GetByEmailAsync(string email) =>
        await db.Users.FirstOrDefaultAsync(u => u.Email == email);

    public async Task<User> CreateAsync(User user)
    {
        db.Users.Add(user);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error creating user with email {Email}", user.Email);
            throw;
        }
        return user;
    }

    public async Task<bool> EmailExistsAsync(string email) =>
        await db.Users.AnyAsync(u => u.Email == email);

    public async Task<User?> GetByIdAsync(int id) =>
        await db.Users.FirstOrDefaultAsync(u => u.Id == id);

    public async Task UpdateAsync(User user)
    {
        user.UpdatedAt = DateTime.UtcNow;
        db.Users.Update(user);
        await db.SaveChangesAsync();
    }

    public async Task SaveResetTokenAsync(int userId, string token, DateTime expiry)
    {
        var user = await db.Users.FindAsync(userId);
        if (user is null)
        {
            return;
        }

        user.PasswordResetToken = token;
        user.PasswordResetTokenExpiry = expiry;
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
    }

    public async Task<User?> GetByResetTokenAsync(string token) =>
        await db.Users.FirstOrDefaultAsync(u =>
            u.PasswordResetToken == token &&
            u.PasswordResetTokenExpiry > DateTime.UtcNow);

    public async Task ClearResetTokenAsync(int userId)
    {
        var user = await db.Users.FindAsync(userId);
        if (user is null)
        {
            return;
        }

        user.PasswordResetToken = null;
        user.PasswordResetTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
    }

    public async Task<string> CreateRefreshTokenAsync(int userId, DateTime expiresAt)
    {
        var token = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(64))
            .Replace("+", "-").Replace("/", "_").Replace("=", "");
        db.RefreshTokens.Add(new Core.Entities.RefreshToken
        {
            UserId = userId,
            Token = token,
            ExpiresAt = expiresAt
        });
        await db.SaveChangesAsync();
        return token;
    }

    public async Task<int?> GetUserIdByRefreshTokenAsync(string token)
    {
        var rt = await db.RefreshTokens.FirstOrDefaultAsync(r =>
            r.Token == token && !r.IsRevoked && r.ExpiresAt > DateTime.UtcNow);
        return rt?.UserId;
    }

    public async Task RevokeRefreshTokenAsync(string token)
    {
        var rt = await db.RefreshTokens.FirstOrDefaultAsync(r => r.Token == token);
        if (rt is null)
        {
            return;
        }

        rt.IsRevoked = true;
        await db.SaveChangesAsync();
    }
}
