# Auth Enhancements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add four auth features — Remember Me, Change Password, Forgot/Reset Password, and Profile Page — to all three roles (Admin, Student, Counselor).

**Architecture:** Backend uses Clean Architecture (Core → Application → Infrastructure → API). Each feature extends AuthService and AuthController; email (for password reset) goes through a new IEmailService abstraction with an Infrastructure implementation. The Profile page and Change Password page are a single combined frontend page at `/profile`, accessible to all roles.

**Tech Stack:** .NET 9 / ASP.NET Core, EF Core (Npgsql), BCrypt.Net-Next, MailKit (email), React 18, Vite, Tailwind CSS v4, React Router v6.

## Global Constraints

- C# 12 primary constructor injection pattern throughout
- Audit logging (`auditRepo.LogAsync`) on every mutating operation
- All `[HttpPost]`/`[HttpPut]` auth endpoints that need the current user require `[Authorize]`
- JWT claims: `ClaimTypes.NameIdentifier` = userId (int), `ClaimTypes.Email`, `ClaimTypes.Name`, `ClaimTypes.Role`
- Push uses GitHub REST API — no git CLI. Use `/push` skill at end of implementation
- Frontend API calls go through `src/api/auth.js` only
- Tailwind CSS v4 — no oklch in html2canvas areas (not relevant here, but noted)
- Soft delete on User: never hard-delete

---

## File Map

### Created
- `backend/FutureCourse.Core/DTOs/Auth/ChangePasswordDto.cs`
- `backend/FutureCourse.Core/DTOs/Auth/ForgotPasswordDto.cs`
- `backend/FutureCourse.Core/DTOs/Auth/ResetPasswordDto.cs`
- `backend/FutureCourse.Core/DTOs/Auth/ProfileDto.cs`
- `backend/FutureCourse.Core/DTOs/Auth/UpdateProfileDto.cs`
- `backend/FutureCourse.Core/Interfaces/IEmailService.cs`
- `backend/FutureCourse.Infrastructure/Services/EmailService.cs`
- `frontend/src/pages/ForgotPassword.jsx`
- `frontend/src/pages/ResetPassword.jsx`
- `frontend/src/pages/Profile.jsx`

### Modified
- `backend/FutureCourse.Core/Entities/User.cs` — add Phone, PasswordResetToken, PasswordResetTokenExpiry
- `backend/FutureCourse.Core/DTOs/Auth/LoginDto.cs` — add RememberMe
- `backend/FutureCourse.Core/Interfaces/IAuthRepository.cs` — add 5 new methods
- `backend/FutureCourse.Infrastructure/Repositories/AuthRepository.cs` — implement 5 new methods
- `backend/FutureCourse.Application/Services/AuthService.cs` — add 5 new methods, update GenerateToken
- `backend/FutureCourse.API/Controllers/AuthController.cs` — add 6 new endpoints
- `backend/FutureCourse.API/Program.cs` — register IEmailService, add SmtpSettings binding
- `backend/FutureCourse.API/appsettings.json` — add Smtp section and App:FrontendUrl
- `frontend/src/api/auth.js` — add 5 new API functions
- `frontend/src/pages/Login.jsx` — add Remember Me checkbox + Forgot password link
- `frontend/src/App.jsx` — add 3 new public routes + /profile route
- `frontend/src/components/Sidebar.jsx` — add Profile link in SECTIONS for all roles

---

## Task 1: Extend User Entity + Add EF Migration

**Files:**
- Modify: `backend/FutureCourse.Core/Entities/User.cs`
- Migration: run `dotnet ef migrations add AddAuthFields`

**Interfaces:**
- Produces: `User.Phone (string?)`, `User.PasswordResetToken (string?)`, `User.PasswordResetTokenExpiry (DateTime?)`

- [ ] **Step 1: Modify User.cs**

```csharp
// backend/FutureCourse.Core/Entities/User.cs
using FutureCourse.Core.Enums;

namespace FutureCourse.Core.Entities;

public class User
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public UserRole Role { get; set; }
    public UserStatus Status { get; set; } = UserStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public bool IsDeleted { get; set; } = false;
    public string? PasswordResetToken { get; set; }
    public DateTime? PasswordResetTokenExpiry { get; set; }

    public ICollection<QuizResult> QuizResults { get; set; } = new List<QuizResult>();
    public ICollection<CounselorAssignment> CounselorAssignments { get; set; } = new List<CounselorAssignment>();
}
```

- [ ] **Step 2: Add EF Core migration**

Run from repo root:
```
cd backend/FutureCourse.Infrastructure
dotnet ef migrations add AddAuthFields --startup-project ../FutureCourse.API
```

Expected output ends with: `Done. To undo this action, use 'ef migrations remove'`
`HostAbortedException` in the output is NORMAL — not an error.

- [ ] **Step 3: Build to verify no compile errors**

```
cd D:\Fun Project
dotnet build FutureCourse.sln
```

Expected: `Build succeeded.`

---

## Task 2: Expand IAuthRepository + AuthRepository

**Files:**
- Modify: `backend/FutureCourse.Core/Interfaces/IAuthRepository.cs`
- Modify: `backend/FutureCourse.Infrastructure/Repositories/AuthRepository.cs`

**Interfaces:**
- Produces: `GetByIdAsync(int id)`, `UpdateAsync(User user)`, `SaveResetTokenAsync(int userId, string token, DateTime expiry)`, `GetByResetTokenAsync(string token)`, `ClearResetTokenAsync(int userId)`

- [ ] **Step 1: Update the interface**

```csharp
// backend/FutureCourse.Core/Interfaces/IAuthRepository.cs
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
}
```

- [ ] **Step 2: Implement the new methods in AuthRepository**

```csharp
// backend/FutureCourse.Infrastructure/Repositories/AuthRepository.cs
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
        if (user is null) return;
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
        if (user is null) return;
        user.PasswordResetToken = null;
        user.PasswordResetTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
    }
}
```

- [ ] **Step 3: Build**

```
cd D:\Fun Project
dotnet build FutureCourse.sln
```

Expected: `Build succeeded.`

---

## Task 3: Remember Me (backend)

**Files:**
- Modify: `backend/FutureCourse.Core/DTOs/Auth/LoginDto.cs`
- Modify: `backend/FutureCourse.Application/Services/AuthService.cs` — update GenerateToken signature, LoginAsync

**Interfaces:**
- Consumes: `LoginDto` with new `RememberMe bool`
- Produces: JWT with 8h expiry (RememberMe=false) or 30d expiry (RememberMe=true)

- [ ] **Step 1: Add RememberMe to LoginDto**

```csharp
// backend/FutureCourse.Core/DTOs/Auth/LoginDto.cs
using System.ComponentModel.DataAnnotations;

namespace FutureCourse.Core.DTOs.Auth;

public class LoginDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Password { get; set; } = string.Empty;
    public bool RememberMe { get; set; } = false;
}
```

- [ ] **Step 2: Update GenerateToken and LoginAsync in AuthService**

Change the private `GenerateToken` method to accept `bool rememberMe`, and pass it from `LoginAsync`.

In `AuthService.cs`, find the `GenerateToken` method and `LoginAsync`. Replace both:

```csharp
// In AuthService.LoginAsync, change the GenerateToken call:
var token = GenerateToken(user, dto.RememberMe);
```

```csharp
// Change private method signature:
private string GenerateToken(User user, bool rememberMe = false)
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

    var expiry = rememberMe ? DateTime.UtcNow.AddDays(30) : DateTime.UtcNow.AddHours(8);

    var token = new JwtSecurityToken(
        issuer: config["Jwt:Issuer"],
        audience: config["Jwt:Audience"],
        claims: claims,
        expires: expiry,
        signingCredentials: creds);

    return new JwtSecurityTokenHandler().WriteToken(token);
}
```

- [ ] **Step 3: Build**

```
cd D:\Fun Project
dotnet build FutureCourse.sln
```

Expected: `Build succeeded.`

---

## Task 4: Email Service

**Files:**
- Create: `backend/FutureCourse.Core/Interfaces/IEmailService.cs`
- Create: `backend/FutureCourse.Infrastructure/Services/EmailService.cs`
- Modify: `backend/FutureCourse.API/Program.cs` — register IEmailService
- Modify: `backend/FutureCourse.API/appsettings.json` — add Smtp and App sections

**Interfaces:**
- Produces: `IEmailService.SendPasswordResetEmailAsync(string toEmail, string toName, string resetLink)`

- [ ] **Step 1: Add MailKit NuGet package**

```
cd backend/FutureCourse.Infrastructure
dotnet add package MailKit
```

Expected: `Successfully installed 'MailKit ...'`

- [ ] **Step 2: Create IEmailService interface**

```csharp
// backend/FutureCourse.Core/Interfaces/IEmailService.cs
namespace FutureCourse.Core.Interfaces;

public interface IEmailService
{
    Task SendPasswordResetEmailAsync(string toEmail, string toName, string resetLink);
}
```

- [ ] **Step 3: Create EmailService implementation**

```csharp
// backend/FutureCourse.Infrastructure/Services/EmailService.cs
using FutureCourse.Core.Interfaces;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using MimeKit;

namespace FutureCourse.Infrastructure.Services;

public class EmailService(IConfiguration config, ILogger<EmailService> logger) : IEmailService
{
    public async Task SendPasswordResetEmailAsync(string toEmail, string toName, string resetLink)
    {
        var host = config["Smtp:Host"] ?? "smtp.gmail.com";
        var port = int.Parse(config["Smtp:Port"] ?? "587");
        var username = config["Smtp:Username"] ?? "";
        var password = config["Smtp:Password"] ?? "";
        var fromEmail = config["Smtp:FromEmail"] ?? "noreply@edu-carrier.com";
        var fromName = config["Smtp:FromName"] ?? "Edu-Carrier";

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(fromName, fromEmail));
        message.To.Add(new MailboxAddress(toName, toEmail));
        message.Subject = "Reset Your Edu-Carrier Password";

        message.Body = new TextPart("html")
        {
            Text = $"""
                <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:32px;">
                  <h2 style="color:#1d4ed8;margin-bottom:8px;">Edu-Carrier</h2>
                  <p style="color:#374151;">Hi {toName},</p>
                  <p style="color:#374151;">Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
                  <a href="{resetLink}"
                     style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#8b5cf6);color:#fff;
                            text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;margin:16px 0;">
                    Reset Password
                  </a>
                  <p style="color:#6b7280;font-size:13px;">If you didn't request this, ignore this email.</p>
                  <p style="color:#6b7280;font-size:12px;margin-top:24px;">© 2026 Edu-Carrier</p>
                </div>
                """
        };

        try
        {
            using var client = new SmtpClient();
            await client.ConnectAsync(host, port, SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(username, password);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);
            logger.LogInformation("Password reset email sent to {Email}", toEmail);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send password reset email to {Email}", toEmail);
            throw;
        }
    }
}
```

- [ ] **Step 4: Register IEmailService in Program.cs**

In `Program.cs`, after the existing `AddScoped` registrations, add:

```csharp
builder.Services.AddScoped<IEmailService, EmailService>();
```

Also add the using statement at the top of the registrations block if needed. The file path is `backend/FutureCourse.API/Program.cs`. Find the line `builder.Services.AddScoped<INotificationRepository, NotificationRepository>();` and add the EmailService line right after.

- [ ] **Step 5: Add Smtp settings to appsettings.json**

Read `backend/FutureCourse.API/appsettings.json` and add the Smtp and App sections. Open the file and add inside the root JSON object:

```json
"App": {
  "FrontendUrl": "http://localhost:5173"
},
"Smtp": {
  "Host": "smtp.gmail.com",
  "Port": "587",
  "Username": "",
  "Password": "",
  "FromEmail": "noreply@edu-carrier.com",
  "FromName": "Edu-Carrier"
},
```

For production (Render), these override via env vars: `Smtp__Username`, `Smtp__Password`, `App__FrontendUrl=https://futurecourse-ui.onrender.com`.

- [ ] **Step 6: Build**

```
cd D:\Fun Project
dotnet build FutureCourse.sln
```

Expected: `Build succeeded.`

---

## Task 5: Auth DTOs (Change Password, Forgot/Reset, Profile)

**Files:**
- Create: `backend/FutureCourse.Core/DTOs/Auth/ChangePasswordDto.cs`
- Create: `backend/FutureCourse.Core/DTOs/Auth/ForgotPasswordDto.cs`
- Create: `backend/FutureCourse.Core/DTOs/Auth/ResetPasswordDto.cs`
- Create: `backend/FutureCourse.Core/DTOs/Auth/ProfileDto.cs`
- Create: `backend/FutureCourse.Core/DTOs/Auth/UpdateProfileDto.cs`

**Interfaces:**
- Produces: all DTO types used by AuthService and AuthController in Task 6+7

- [ ] **Step 1: Create ChangePasswordDto**

```csharp
// backend/FutureCourse.Core/DTOs/Auth/ChangePasswordDto.cs
using System.ComponentModel.DataAnnotations;

namespace FutureCourse.Core.DTOs.Auth;

public class ChangePasswordDto
{
    [Required] public string CurrentPassword { get; set; } = string.Empty;
    [Required, MinLength(6)] public string NewPassword { get; set; } = string.Empty;
}
```

- [ ] **Step 2: Create ForgotPasswordDto**

```csharp
// backend/FutureCourse.Core/DTOs/Auth/ForgotPasswordDto.cs
using System.ComponentModel.DataAnnotations;

namespace FutureCourse.Core.DTOs.Auth;

public class ForgotPasswordDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
}
```

- [ ] **Step 3: Create ResetPasswordDto**

```csharp
// backend/FutureCourse.Core/DTOs/Auth/ResetPasswordDto.cs
using System.ComponentModel.DataAnnotations;

namespace FutureCourse.Core.DTOs.Auth;

public class ResetPasswordDto
{
    [Required] public string Token { get; set; } = string.Empty;
    [Required, MinLength(6)] public string NewPassword { get; set; } = string.Empty;
}
```

- [ ] **Step 4: Create ProfileDto**

```csharp
// backend/FutureCourse.Core/DTOs/Auth/ProfileDto.cs
namespace FutureCourse.Core.DTOs.Auth;

public class ProfileDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string Role { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
```

- [ ] **Step 5: Create UpdateProfileDto**

```csharp
// backend/FutureCourse.Core/DTOs/Auth/UpdateProfileDto.cs
using System.ComponentModel.DataAnnotations;

namespace FutureCourse.Core.DTOs.Auth;

public class UpdateProfileDto
{
    [Required, MaxLength(100)] public string FullName { get; set; } = string.Empty;
    [Phone, MaxLength(20)] public string? Phone { get; set; }
}
```

- [ ] **Step 6: Build**

```
cd D:\Fun Project
dotnet build FutureCourse.sln
```

Expected: `Build succeeded.`

---

## Task 6: AuthService — 5 new methods

**Files:**
- Modify: `backend/FutureCourse.Application/Services/AuthService.cs`

**Interfaces:**
- Consumes: `IAuthRepository` (expanded in Task 2), `IEmailService` (Task 4), all DTOs from Task 5
- Produces:
  - `ChangePasswordAsync(int userId, ChangePasswordDto dto) → (bool success, string message)`
  - `ForgotPasswordAsync(ForgotPasswordDto dto) → (bool success, string message)`
  - `ResetPasswordAsync(ResetPasswordDto dto) → (bool success, string message)`
  - `GetProfileAsync(int userId) → ProfileDto?`
  - `UpdateProfileAsync(int userId, UpdateProfileDto dto) → (bool success, string message, ProfileDto? data)`

- [ ] **Step 1: Rewrite AuthService.cs with all methods**

Replace the full file content:

```csharp
// backend/FutureCourse.Application/Services/AuthService.cs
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

namespace FutureCourse.Application.Services;

public class AuthService(
    IAuthRepository authRepo,
    IAuditRepository auditRepo,
    IEmailService emailService,
    IConfiguration config,
    ILogger<AuthService> logger)
{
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

        return (true, "Registration successful. Awaiting admin approval.", null);
    }

    public async Task<(bool success, string message, AuthResponseDto? data)> LoginAsync(LoginDto dto)
    {
        var user = await authRepo.GetByEmailAsync(dto.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            logger.LogWarning("Failed login attempt for {Email}", dto.Email);
            return (false, "Invalid email or password.", null);
        }

        if (user.Status != UserStatus.Active)
        {
            logger.LogWarning("Login denied for {Email} — account status: {Status}", dto.Email, user.Status);
            return (false, $"Account is {user.Status}. Contact admin.", null);
        }

        var token = GenerateToken(user, dto.RememberMe);
        await auditRepo.LogAsync(new AuditLog { UserId = user.Id, Action = "Login", EntityName = "User", EntityId = user.Id.ToString(), Details = "User logged in" });

        logger.LogInformation("User {Email} ({Role}) logged in", user.Email, user.Role);

        return (true, "Login successful.", new AuthResponseDto
        {
            Token = token,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role.ToString(),
            Status = user.Status.ToString()
        });
    }

    public async Task<(bool success, string message)> ChangePasswordAsync(int userId, ChangePasswordDto dto)
    {
        var user = await authRepo.GetByIdAsync(userId);
        if (user is null) return (false, "User not found.");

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
        // Always return success to prevent email enumeration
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
        if (user is null) return null;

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
        if (user is null) return (false, "User not found.", null);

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

    private string GenerateToken(User user, bool rememberMe = false)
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

        var expiry = rememberMe ? DateTime.UtcNow.AddDays(30) : DateTime.UtcNow.AddHours(8);

        var token = new JwtSecurityToken(
            issuer: config["Jwt:Issuer"],
            audience: config["Jwt:Audience"],
            claims: claims,
            expires: expiry,
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
```

- [ ] **Step 2: Build**

```
cd D:\Fun Project
dotnet build FutureCourse.sln
```

Expected: `Build succeeded.`

---

## Task 7: AuthController — 6 new endpoints

**Files:**
- Modify: `backend/FutureCourse.API/Controllers/AuthController.cs`

**Interfaces:**
- Consumes: `AuthService` (all new methods from Task 6)
- Produces:
  - `POST /api/auth/forgot-password` (public)
  - `POST /api/auth/reset-password` (public)
  - `PUT /api/auth/change-password` (Authorize)
  - `GET /api/auth/profile` (Authorize)
  - `PUT /api/auth/profile` (Authorize)

- [ ] **Step 1: Rewrite AuthController.cs**

```csharp
// backend/FutureCourse.API/Controllers/AuthController.cs
using FutureCourse.Application.Services;
using FutureCourse.Core.DTOs.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService authService, ILogger<AuthController> logger) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        logger.LogInformation("Registration attempt for {Email}", dto.Email);
        var (success, message, _) = await authService.RegisterAsync(dto);
        return success ? Ok(new { message }) : BadRequest(new { message });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        logger.LogInformation("Login attempt for {Email}", dto.Email);
        var (success, message, data) = await authService.LoginAsync(dto);
        return success ? Ok(new { message, data }) : Unauthorized(new { message });
    }

    [Authorize]
    [HttpPut("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var (success, message) = await authService.ChangePasswordAsync(userId, dto);
        return success ? Ok(new { message }) : BadRequest(new { message });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordDto dto)
    {
        var (success, message) = await authService.ForgotPasswordAsync(dto);
        return success ? Ok(new { message }) : StatusCode(503, new { message });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordDto dto)
    {
        var (success, message) = await authService.ResetPasswordAsync(dto);
        return success ? Ok(new { message }) : BadRequest(new { message });
    }

    [Authorize]
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var profile = await authService.GetProfileAsync(userId);
        return profile is null ? NotFound() : Ok(profile);
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(UpdateProfileDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var (success, message, data) = await authService.UpdateProfileAsync(userId, dto);
        return success ? Ok(new { message, data }) : BadRequest(new { message });
    }
}
```

- [ ] **Step 2: Build and run backend locally to verify**

```
cd D:\Fun Project
dotnet build FutureCourse.sln
```

Expected: `Build succeeded.`

Test with Swagger at `http://localhost:8080/swagger`:
- `POST /api/auth/forgot-password` → `{ "email": "test@test.com" }` should return 200 with message
- `GET /api/auth/profile` → requires JWT Bearer token — use the Authorize button in Swagger

---

## Task 8: Frontend API functions + Login page updates

**Files:**
- Modify: `frontend/src/api/auth.js`
- Modify: `frontend/src/pages/Login.jsx`

**Interfaces:**
- Produces: `changePassword(data)`, `forgotPassword(email)`, `resetPassword(token, newPassword)`, `getProfile()`, `updateProfile(data)` exports from `src/api/auth.js`

- [ ] **Step 1: Update auth.js**

```js
// frontend/src/api/auth.js
import api from './axios'

export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)
export const getProfile = () => api.get('/auth/profile')
export const updateProfile = (data) => api.put('/auth/profile', data)
export const changePassword = (data) => api.put('/auth/change-password', data)
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email })
export const resetPassword = (token, newPassword) => api.post('/auth/reset-password', { token, newPassword })
```

- [ ] **Step 2: Update Login.jsx — add Remember Me + Forgot password link**

Replace the form section in `Login.jsx`. The full file changes:

1. Add `rememberMe` to form state: `const [form, setForm] = useState({ email: '', password: '', rememberMe: false })`
2. After the password field div and before the submit button, add:

```jsx
{/* Remember Me + Forgot password row */}
<div className="flex items-center justify-between">
  <label className="flex items-center gap-2 cursor-pointer">
    <input
      type="checkbox"
      checked={form.rememberMe}
      onChange={e => setForm({ ...form, rememberMe: e.target.checked })}
      className="w-4 h-4 rounded accent-blue-500"
    />
    <span className="text-sm text-slate-400">Remember me</span>
  </label>
  <Link to="/forgot-password" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
    Forgot password?
  </Link>
</div>
```

The full updated Login.jsx:

```jsx
import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false })
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const registered = location.state?.registered

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatusMsg(null)
    setLoading(true)
    try {
      const res = await login(form)
      const { data } = res.data
      loginUser(data.token, { fullName: data.fullName, email: data.email, role: data.role })
      if (data.role === 'Admin') navigate('/admin')
      else if (data.role === 'Student') navigate('/student')
      else navigate('/counselor')
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  const inputCls = 'w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0f1e' }}>

      {/* Left panel */}
      <div className="hidden md:flex w-[400px] shrink-0 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0c1a3a 0%, #0f1629 100%)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)', transform: 'translate(-30%, -30%)' }} />
        <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)', transform: 'translate(30%, 30%)' }} />

        <div className="relative z-10">
          <div className="font-bold text-xl mb-12 tracking-tight bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
            Edu-Carrier
          </div>
          <h2 className="text-2xl font-semibold text-white leading-snug mb-3">
            Career guidance for the next generation
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed mb-10">
            Smart recommendations, expert counselors, and a clear path to your future.
          </p>
          <div className="flex flex-col gap-4">
            {[
              { icon: '🎯', text: 'Personalised career quiz' },
              { icon: '👨‍💼', text: 'Expert counselor support' },
              { icon: '🏛', text: 'Course & college matching' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
                  style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.2)' }}>
                  {f.icon}
                </div>
                {f.text}
              </div>
            ))}
          </div>
        </div>
        <div className="text-xs text-slate-600 relative z-10">© 2026 Edu-Carrier</div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md rounded-2xl p-8"
          style={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h1 className="text-2xl font-semibold text-white mb-1">Welcome back</h1>
          <p className="text-sm text-slate-400 mb-6">Enter your credentials to continue</p>

          {registered && (
            <div className="mb-5 rounded-lg px-4 py-3 text-sm text-emerald-400"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
              Account created. Awaiting admin approval before you can sign in.
            </div>
          )}
          {statusMsg && (
            <div className="mb-5 rounded-lg px-4 py-3 text-sm text-red-400"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              {statusMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-300">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
                className={inputCls}
                style={{ background: '#060b18', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-300">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  className={inputCls + ' pr-14'}
                  style={{ background: '#060b18', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.rememberMe}
                  onChange={e => setForm({ ...form, rememberMe: e.target.checked })}
                  className="w-4 h-4 rounded accent-blue-500"
                />
                <span className="text-sm text-slate-400">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
                Forgot password?
              </Link>
            </div>

            <button type="submit" disabled={loading}
              className="w-full text-white font-medium rounded-lg py-2.5 text-sm transition-all disabled:opacity-60 mt-1"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-slate-500">
            No account?{' '}
            <Link to="/register" className="font-medium text-blue-400 hover:text-blue-300 transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
```

---

## Task 9: ForgotPassword.jsx + ResetPassword.jsx

**Files:**
- Create: `frontend/src/pages/ForgotPassword.jsx`
- Create: `frontend/src/pages/ResetPassword.jsx`

**Interfaces:**
- Consumes: `forgotPassword(email)`, `resetPassword(token, newPassword)` from `src/api/auth.js`
- Produces: two new public pages at `/forgot-password` and `/reset-password`

- [ ] **Step 1: Create ForgotPassword.jsx**

```jsx
// frontend/src/pages/ForgotPassword.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../api/auth'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await forgotPassword(email)
      setSent(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally { setLoading(false) }
  }

  const inputCls = 'w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'

  return (
    <div className="flex min-h-screen items-center justify-center p-8" style={{ background: '#0a0f1e' }}>
      <div className="w-full max-w-md rounded-2xl p-8" style={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.08)' }}>

        <div className="font-bold text-lg mb-8 tracking-tight bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
          Edu-Carrier
        </div>

        {sent ? (
          <div className="text-center">
            <div className="text-4xl mb-4">📬</div>
            <h1 className="text-xl font-semibold text-white mb-2">Check your inbox</h1>
            <p className="text-sm text-slate-400 mb-6">
              If an account with that email exists, we sent a password reset link. Check your spam folder too.
            </p>
            <Link to="/login" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
              ← Back to Sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-white mb-1">Forgot password?</h1>
            <p className="text-sm text-slate-400 mb-6">Enter your email and we'll send you a reset link.</p>

            {error && (
              <div className="mb-5 rounded-lg px-4 py-3 text-sm text-red-400"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300">Email address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className={inputCls}
                  style={{ background: '#060b18', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
              <button type="submit" disabled={loading}
                className="w-full text-white font-medium rounded-lg py-2.5 text-sm transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
                {loading ? 'Sending...' : 'Send reset link'}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-slate-500">
              Remembered it?{' '}
              <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300 transition-colors">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create ResetPassword.jsx**

```jsx
// frontend/src/pages/ResetPassword.jsx
import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { resetPassword } from '../api/auth'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [showPw, setShowPw] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (!token) { setError('Invalid reset link.'); return }
    setLoading(true)
    try {
      await resetPassword(token, form.password)
      setDone(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. This link may have expired.')
    } finally { setLoading(false) }
  }

  const inputCls = 'w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'

  return (
    <div className="flex min-h-screen items-center justify-center p-8" style={{ background: '#0a0f1e' }}>
      <div className="w-full max-w-md rounded-2xl p-8" style={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.08)' }}>

        <div className="font-bold text-lg mb-8 tracking-tight bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
          Edu-Carrier
        </div>

        {done ? (
          <div className="text-center">
            <div className="text-4xl mb-4">✅</div>
            <h1 className="text-xl font-semibold text-white mb-2">Password reset!</h1>
            <p className="text-sm text-slate-400">Redirecting you to sign in...</p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-white mb-1">Set new password</h1>
            <p className="text-sm text-slate-400 mb-6">Choose a strong password for your account.</p>

            {error && (
              <div className="mb-5 rounded-lg px-4 py-3 text-sm text-red-400"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </div>
            )}

            {!token && (
              <div className="mb-5 rounded-lg px-4 py-3 text-sm text-amber-400"
                style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                Invalid or missing reset token. Please request a new reset link.
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300">New password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                    className={inputCls + ' pr-14'}
                    style={{ background: '#060b18', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300">Confirm password</label>
                <input
                  type="password"
                  placeholder="Re-enter new password"
                  value={form.confirm}
                  onChange={e => setForm({ ...form, confirm: e.target.value })}
                  required
                  className={inputCls}
                  style={{ background: '#060b18', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
              <button type="submit" disabled={loading || !token}
                className="w-full text-white font-medium rounded-lg py-2.5 text-sm transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
                {loading ? 'Resetting...' : 'Reset password'}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-slate-500">
              <Link to="/login" className="text-blue-400 hover:text-blue-300 transition-colors">
                ← Back to Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
```

---

## Task 10: Profile.jsx (Profile + Change Password)

**Files:**
- Create: `frontend/src/pages/Profile.jsx`

**Interfaces:**
- Consumes: `getProfile()`, `updateProfile(data)`, `changePassword(data)` from `src/api/auth.js`
- Produces: Profile page at `/profile` with two sections — Personal Info and Change Password

- [ ] **Step 1: Create Profile.jsx**

```jsx
// frontend/src/pages/Profile.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProfile, updateProfile, changePassword } from '../api/auth'
import Navbar from '../components/Navbar'
import toast from 'react-hot-toast'

const card = { background: '#1e293b', border: '1px solid rgba(255,255,255,0.09)' }
const inputCls = 'w-full rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition-colors focus:ring-2 focus:ring-blue-500/50'
const inputStyle = { background: '#0d1117', border: '1px solid rgba(255,255,255,0.1)' }

const ROLE_COLORS = {
  Admin:     { bg: 'rgba(239,68,68,0.12)',   color: '#f87171',  border: 'rgba(239,68,68,0.25)'   },
  Student:   { bg: 'rgba(59,130,246,0.12)',  color: '#60a5fa',  border: 'rgba(59,130,246,0.25)'  },
  Counselor: { bg: 'rgba(16,185,129,0.12)',  color: '#34d399',  border: 'rgba(16,185,129,0.25)'  },
}

export default function Profile() {
  const { user: authUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [saving, setSaving] = useState(false)
  const [changingPw, setChangingPw] = useState(false)
  const [showPw, setShowPw] = useState(false)

  useEffect(() => {
    getProfile().then(r => {
      setProfile(r.data)
      setProfileForm({ fullName: r.data.fullName, phone: r.data.phone ?? '' })
    }).catch(() => toast.error('Failed to load profile.'))
  }, [])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    if (!profileForm.fullName.trim()) { toast.error('Full name is required.'); return }
    setSaving(true)
    try {
      const res = await updateProfile({ fullName: profileForm.fullName.trim(), phone: profileForm.phone || null })
      setProfile(res.data.data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.')
    } finally { setSaving(false) }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('New passwords do not match.'); return }
    if (pwForm.newPassword.length < 6) { toast.error('New password must be at least 6 characters.'); return }
    setChangingPw(true)
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed successfully!')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.')
    } finally { setChangingPw(false) }
  }

  const roleClr = ROLE_COLORS[profile?.role] ?? ROLE_COLORS.Student
  const initial = profile?.fullName?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <div className="min-h-screen" style={{ background: '#111827' }}>
      <Navbar />

      <div className="px-6 py-4 mb-6" style={{ background: '#1a2535', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-3xl mx-auto">
          <h1 className="text-xl font-semibold text-slate-100">My Profile</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your personal information and security</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 pb-10 flex flex-col gap-6">

        {/* Avatar + role banner */}
        {profile && (
          <div className="rounded-xl p-6 flex items-center gap-5" style={card}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-slate-100 truncate">{profile.fullName}</h2>
              <p className="text-sm text-slate-500 truncate">{profile.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                  style={{ background: roleClr.bg, color: roleClr.color, border: `1px solid ${roleClr.border}` }}>
                  {profile.role}
                </span>
                <span className="text-xs text-slate-600">
                  Joined {new Date(profile.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Personal info form */}
        <div className="rounded-xl p-6" style={card}>
          <h3 className="text-sm font-semibold text-slate-200 mb-5">Personal Information</h3>
          <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400">Full Name</label>
                <input
                  value={profileForm.fullName}
                  onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  required
                  placeholder="Your full name"
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400">Phone (optional)</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Email</label>
              <div className="rounded-lg px-3 py-2.5 text-sm text-slate-500"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {profile?.email ?? '...'}
              </div>
              <p className="text-xs text-slate-600">Email cannot be changed. Contact admin if needed.</p>
            </div>
            <div className="flex justify-end pt-1">
              <button type="submit" disabled={saving}
                className="text-white font-medium rounded-lg px-5 py-2 text-sm transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Change password form */}
        <div className="rounded-xl p-6" style={card}>
          <h3 className="text-sm font-semibold text-slate-200 mb-1">Change Password</h3>
          <p className="text-xs text-slate-500 mb-5">Leave blank if you don't want to change your password.</p>
          <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Current Password</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
                placeholder="Enter current password"
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400">New Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={pwForm.newPassword}
                    onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    required
                    placeholder="Min. 6 characters"
                    className={inputCls + ' pr-14'}
                    style={inputStyle}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400">Confirm New Password</label>
                <input
                  type="password"
                  value={pwForm.confirm}
                  onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })}
                  required
                  placeholder="Re-enter new password"
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <button type="submit" disabled={changingPw}
                className="text-white font-medium rounded-lg px-5 py-2 text-sm transition-all disabled:opacity-60"
                style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
                {changingPw ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  )
}
```

---

## Task 11: Wire Routes + Sidebar

**Files:**
- Modify: `frontend/src/App.jsx` — add 3 public routes + /profile authenticated route
- Modify: `frontend/src/components/Sidebar.jsx` — add Profile link

**Interfaces:**
- Produces: `/forgot-password`, `/reset-password`, `/profile` routes live

- [ ] **Step 1: Read App.jsx current structure, then add routes**

In `App.jsx`, find the public routes section (where `/login` and `/register` are defined) and add:

```jsx
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'
```

Add these two public routes alongside `/login`:
```jsx
<Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password" element={<ResetPassword />} />
```

Add the `/profile` protected route accessible to all authenticated roles. In the section where other authenticated routes are, add:
```jsx
<Route path="/profile" element={
  <PrivateRoute allowedRoles={['Admin', 'Student', 'Counselor']}>
    <Profile />
  </PrivateRoute>
} />
```

- [ ] **Step 2: Add Profile to Sidebar SECTIONS**

In `Sidebar.jsx`, the `SECTIONS` constant defines nav links per role. Add a Profile link to each role's sections. Each role currently has one section group. Add a new section group for each role, or append to the existing ones.

The cleanest approach: add a `PROFILE` section shared at the bottom for all roles. In the `SECTIONS` constant, add a `Profile` entry to each role's array:

For `Admin`, `Student`, and `Counselor` arrays, add the following section at the end of each role's array:

```js
{
  label: 'ACCOUNT',
  links: [
    { to: '/profile', label: 'Profile', icon: <UserIcon /> },
  ],
},
```

Also add a `UserIcon` SVG function alongside the existing icon functions in Sidebar.jsx:

```jsx
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )
}
```

---

## Post-Implementation Checklist

- [ ] Run `dotnet build FutureCourse.sln` — `Build succeeded.`
- [ ] Run backend locally (`cd backend/FutureCourse.API && dotnet run`) — migration applies automatically, no errors
- [ ] Run frontend (`cd frontend && npm run dev`) — no TypeScript/lint errors
- [ ] Test Remember Me: login with checkbox checked → token expires 30 days from now (verify in jwt.io)
- [ ] Test Change Password: login → go to `/profile` → change password → logout → login with new password
- [ ] Test Forgot Password: click "Forgot password?" → enter email → check console log for reset link (email fails locally without SMTP config — that's fine)
- [ ] Test Reset Password: copy token from console log → navigate to `/reset-password?token=<TOKEN>` → set new password → login
- [ ] Test Profile Update: go to `/profile` → change name/phone → refresh page → verify persisted
- [ ] Run `/deploy "feat: auth enhancements — remember me, change password, forgot/reset password, profile page"`

---

## Render Deployment — Required Env Vars

After deploying, add these in Render → futurecourse → Environment:

```
Smtp__Host=smtp.gmail.com
Smtp__Port=587
Smtp__Username=<your-gmail>@gmail.com
Smtp__Password=<16-char-app-password>
Smtp__FromEmail=<your-gmail>@gmail.com
Smtp__FromName=Edu-Carrier
App__FrontendUrl=https://futurecourse-ui.onrender.com
```

To get a Gmail App Password: Google Account → Security → 2-Step Verification → App passwords → generate for "Mail".
