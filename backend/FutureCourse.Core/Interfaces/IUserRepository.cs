using FutureCourse.Core.Entities;
using FutureCourse.Core.Enums;

namespace FutureCourse.Core.Interfaces;

public interface IUserRepository
{
    Task<IEnumerable<User>> GetAllAsync();
    Task<IEnumerable<User>> GetByStatusAsync(UserStatus status);
    Task<IEnumerable<User>> GetByRoleAsync(UserRole role);
    Task<User?> GetByIdAsync(int id);
    Task<User> UpdateAsync(User user);
    Task<bool> SoftDeleteAsync(int id);
}
