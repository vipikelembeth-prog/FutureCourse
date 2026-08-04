using FutureCourse.Core.DTOs.Auth;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Enums;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class AuthService(
    IAuthRepository authRepo,
    IAuditRepository auditRepo,
    IEmailService emailService,
    IConfiguration config,
    ILogger<AuthService> logger)
{
    private static readonly HttpClient _http = new();

    public async Task<(bool success, string message, AuthResponseDto? data)> RegisterAsync(RegisterDto dto)
    {
        if (await authRepo.EmailExistsAsync(dto.Email))
        {
            logger.LogWarning("Registration failed — email already exists: {Email}", dto.Email);
            return (false, "Email already registered.", null);
        }

        var user = new User
        {
            FullName = dto.FullName,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role,
            Status = dto.Role == UserRole.Admin ? UserStatus.Active : UserStatus.Pending
        };

        await authRepo.CreateAsync(user);
        await auditRepo.LogAsync(new AuditLog { UserId = user.Id, Action = "Register", EntityName = "User", EntityId = user.Id.ToString(), Details = $"{dto.Role} registered" });

        logger.LogInformation("New {Role} registered: {Email}", dto.Role, dto.Email);

        if (dto.Role != UserRole.Admin)
        {
            await NotifyN8nNewStudentAsync(dto.FullName, dto.Email);
        }

        return (true, "Registration successful. Awaiting admin approval.", null);
    }

    public async Task<(bool success, string message, AuthResponseDto? data, string? refreshToken)> LoginAsync(LoginDto dto)
    {
        var user = await authRepo.GetByEmailAsync(dto.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            logger.LogWarning("Failed login attempt for {Email}", dto.Email);
            return (false, "Invalid email or password.", null, null);
        }

        if (user.Status != UserStatus.Active)
        {
            logger.LogWarning("Login denied for {Email} — account status: {Status}", dto.Email, user.Status);
            return (false, $"Account is {user.Status}. Contact admin.", null, null);
        }

        var accessToken = GenerateToken(user);
        var refreshExpiry = dto.RememberMe ? DateTime.UtcNow.AddDays(30) : DateTime.UtcNow.AddDays(7);
        var refreshToken = await authRepo.CreateRefreshTokenAsync(user.Id, refreshExpiry);

        await auditRepo.LogAsync(new AuditLog { UserId = user.Id, Action = "Login", EntityName = "User", EntityId = user.Id.ToString(), Details = "User logged in" });
        logger.LogInformation("User {Email} ({Role}) logged in", user.Email, user.Role);

        return (true, "Login successful.", new AuthResponseDto
        {
            Token = accessToken,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role.ToString(),
            Status = user.Status.ToString()
        }, refreshToken);
    }

    public async Task<(bool success, string message, string? accessToken)> RefreshAsync(string refreshToken)
    {
        var userId = await authRepo.GetUserIdByRefreshTokenAsync(refreshToken);
        if (userId is null)
        {
            logger.LogWarning("Refresh attempted with invalid or expired token");
            return (false, "Invalid or expired session.", null);
        }

        var user = await authRepo.GetByIdAsync(userId.Value);
        if (user is null || user.Status != UserStatus.Active)
        {
            return (false, "Account is inactive.", null);
        }

        await authRepo.RevokeRefreshTokenAsync(refreshToken);
        var newAccessToken = GenerateToken(user);

        logger.LogInformation("Access token refreshed for user {UserId}", userId);
        return (true, "Token refreshed.", newAccessToken);
    }

    public async Task RevokeAsync(string refreshToken)
    {
        await authRepo.RevokeRefreshTokenAsync(refreshToken);
    }

    public async Task<(bool success, string message)> ChangePasswordAsync(int userId, ChangePasswordDto dto)
    {
        var user = await authRepo.GetByIdAsync(userId);
        if (user is null)
        {
            return (false, "User not found.");
        }

        if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
        {
            logger.LogWarning("Change password failed — wrong current password for user {UserId}", userId);
            return (false, "Current password is incorrect.");
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        await authRepo.UpdateAsync(user);
        await auditRepo.LogAsync(new AuditLog { UserId = userId, Action = "ChangePassword", EntityName = "User", EntityId = userId.ToString(), Details = "Password changed" });

        logger.LogInformation("User {UserId} changed their password", userId);
        return (true, "Password changed successfully.");
    }

    public async Task<(bool success, string message)> ForgotPasswordAsync(ForgotPasswordDto dto)
    {
        var user = await authRepo.GetByEmailAsync(dto.Email);
        if (user is null || user.IsDeleted)
        {
            logger.LogInformation("Forgot password requested for unknown email {Email}", dto.Email);
            return (true, "If an account with that email exists, you will receive a reset link.");
        }

        var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))
            .Replace("+", "-").Replace("/", "_").Replace("=", "");
        var expiry = DateTime.UtcNow.AddHours(1);

        await authRepo.SaveResetTokenAsync(user.Id, token, expiry);

        var frontendUrl = config["App:FrontendUrl"] ?? "http://localhost:5173";
        var resetLink = $"{frontendUrl}/reset-password?token={token}";

        try
        {
            await emailService.SendPasswordResetEmailAsync(user.Email, user.FullName, resetLink);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send reset email to {Email}", dto.Email);
            return (false, "Could not send reset email. Please try again later.");
        }

        await auditRepo.LogAsync(new AuditLog { UserId = user.Id, Action = "ForgotPassword", EntityName = "User", EntityId = user.Id.ToString(), Details = "Password reset email sent" });

        return (true, "If an account with that email exists, you will receive a reset link.");
    }

    public async Task<(bool success, string message)> ResetPasswordAsync(ResetPasswordDto dto)
    {
        var user = await authRepo.GetByResetTokenAsync(dto.Token);
        if (user is null)
        {
            logger.LogWarning("Reset password attempted with invalid or expired token");
            return (false, "This reset link is invalid or has expired.");
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        await authRepo.UpdateAsync(user);
        await authRepo.ClearResetTokenAsync(user.Id);
        await auditRepo.LogAsync(new AuditLog { UserId = user.Id, Action = "ResetPassword", EntityName = "User", EntityId = user.Id.ToString(), Details = "Password reset via email token" });

        logger.LogInformation("User {UserId} reset their password via email token", user.Id);
        return (true, "Password reset successfully. You can now sign in.");
    }

    public async Task<ProfileDto?> GetProfileAsync(int userId)
    {
        var user = await authRepo.GetByIdAsync(userId);
        if (user is null)
        {
            return null;
        }

        return new ProfileDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Role = user.Role.ToString(),
            Status = user.Status.ToString(),
            CreatedAt = user.CreatedAt
        };
    }

    public async Task<(bool success, string message, ProfileDto? data)> UpdateProfileAsync(int userId, UpdateProfileDto dto)
    {
        var user = await authRepo.GetByIdAsync(userId);
        if (user is null)
        {
            return (false, "User not found.", null);
        }

        user.FullName = dto.FullName;
        user.Phone = dto.Phone;
        await authRepo.UpdateAsync(user);
        await auditRepo.LogAsync(new AuditLog { UserId = userId, Action = "UpdateProfile", EntityName = "User", EntityId = userId.ToString(), Details = "Profile updated" });

        logger.LogInformation("User {UserId} updated their profile", userId);

        return (true, "Profile updated successfully.", new ProfileDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Role = user.Role.ToString(),
            Status = user.Status.ToString(),
            CreatedAt = user.CreatedAt
        });
    }

    private async Task NotifyN8nNewStudentAsync(string studentName, string studentEmail)
    {
        var webhookUrl = config["N8n:RegistrationWebhookUrl"];
        if (string.IsNullOrWhiteSpace(webhookUrl))
        {
            return;
        }

        try
        {
            var body = JsonSerializer.Serialize(new { studentName, studentEmail, registeredAt = DateTime.UtcNow });
            var response = await _http.PostAsync(webhookUrl, new StringContent(body, Encoding.UTF8, "application/json"));

            if (!response.IsSuccessStatusCode)
            {
                logger.LogError("n8n registration webhook returned {Status} for {Email}", response.StatusCode, studentEmail);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to notify n8n registration webhook for {Email}", studentEmail);
        }
    }

    private string GenerateToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role.ToString())
        };

        var token = new JwtSecurityToken(
            issuer: config["Jwt:Issuer"],
            audience: config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(15),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
