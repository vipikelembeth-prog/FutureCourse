using FutureCourse.Core.Entities;

namespace FutureCourse.Core.Interfaces;

public interface IAuthRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<User> CreateAsync(User user);
    Task<bool> EmailExistsAsync(string email);
    Task<User?> GetByIdAsync(int id);
    Task UpdateAsync(User user);
    Task SaveResetTokenAsync(int userId, string token, DateTime expiry);
    Task<User?> GetByResetTokenAsync(string token);
    Task ClearResetTokenAsync(int userId);
    Task<string> CreateRefreshTokenAsync(int userId, DateTime expiresAt);
    Task<int?> GetUserIdByRefreshTokenAsync(string token);
    Task RevokeRefreshTokenAsync(string token);
}
