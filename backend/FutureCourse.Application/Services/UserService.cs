using FutureCourse.Core.DTOs.User;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Enums;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Application.Services;

public class UserService(IUserRepository userRepo, IAuditRepository auditRepo, ILogger<UserService> logger, IEmailService emailService)
{
    public async Task<IEnumerable<UserDto>> GetAllAsync() =>
        (await userRepo.GetAllAsync()).Select(MapToDto);

    public async Task<IEnumerable<UserDto>> GetPendingAsync() =>
        (await userRepo.GetByStatusAsync(UserStatus.Pending)).Select(MapToDto);

    public async Task<(bool success, string message)> ApproveAsync(int id, int adminId)
    {
        var user = await userRepo.GetByIdAsync(id);
        if (user is null)
        {
            logger.LogWarning("Admin {AdminId} tried to approve non-existent user {UserId}", adminId, id);
            return (false, "User not found.");
        }
        user.Status = UserStatus.Active;
        await userRepo.UpdateAsync(user);
        await auditRepo.LogAsync(new AuditLog { UserId = adminId, Action = "Approve", EntityName = "User", EntityId = id.ToString(), Details = $"Approved {user.Role}: {user.Email}" });
        logger.LogInformation("Admin {AdminId} approved user {Email}", adminId, user.Email);
        await emailService.SendAccountApprovedAsync(user.Email, user.FullName);
        return (true, "User approved.");
    }

    public async Task<(bool success, string message)> RejectAsync(int id, int adminId)
    {
        var user = await userRepo.GetByIdAsync(id);
        if (user is null)
        {
            logger.LogWarning("Admin {AdminId} tried to reject non-existent user {UserId}", adminId, id);
            return (false, "User not found.");
        }
        user.Status = UserStatus.Rejected;
        await userRepo.UpdateAsync(user);
        await auditRepo.LogAsync(new AuditLog { UserId = adminId, Action = "Reject", EntityName = "User", EntityId = id.ToString(), Details = $"Rejected {user.Role}: {user.Email}" });
        logger.LogInformation("Admin {AdminId} rejected user {Email}", adminId, user.Email);
        return (true, "User rejected.");
    }

    public async Task<IEnumerable<UserDto>> GetStudentsAsync() =>
        (await userRepo.GetByRoleAsync(UserRole.Student)).Select(MapToDto);

    public async Task<IEnumerable<UserDto>> GetCounselorsAsync() =>
        (await userRepo.GetByRoleAsync(UserRole.Counselor)).Select(MapToDto);

    private static UserDto MapToDto(Core.Entities.User u) => new()
    {
        Id = u.Id,
        FullName = u.FullName,
        Email = u.Email,
        Role = u.Role.ToString(),
        Status = u.Status.ToString(),
        CreatedAt = u.CreatedAt
    };
}
