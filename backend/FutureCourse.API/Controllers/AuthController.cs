using FutureCourse.Application.Services;
using FutureCourse.Core.DTOs.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using System.Security.Claims;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService authService, ILogger<AuthController> logger) : ControllerBase
{
    private const string RefreshCookieName = "refresh_token";

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        logger.LogInformation("Registration attempt for {Email}", dto.Email);
        var (success, message, _) = await authService.RegisterAsync(dto);
        return success ? Ok(new { message }) : BadRequest(new { message });
    }

    [HttpPost("login")]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        logger.LogInformation("Login attempt for {Email}", dto.Email);
        var (success, message, data, refreshToken) = await authService.LoginAsync(dto);
        if (!success)
        {
            return Unauthorized(new { message });
        }

        SetRefreshCookie(refreshToken!, dto.RememberMe ? 30 : 7);
        return Ok(new { message, data });
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        var token = Request.Cookies[RefreshCookieName];
        if (string.IsNullOrEmpty(token))
        {
            return Unauthorized(new { message = "No session found." });
        }

        var (success, message, accessToken) = await authService.RefreshAsync(token);
        if (!success)
        {
            ClearRefreshCookie();
            return Unauthorized(new { message });
        }

        return Ok(new { token = accessToken });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var token = Request.Cookies[RefreshCookieName];
        if (!string.IsNullOrEmpty(token))
        {
            await authService.RevokeAsync(token);
        }

        ClearRefreshCookie();
        return Ok(new { message = "Logged out." });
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
    [EnableRateLimiting("forgot-password")]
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

    private void SetRefreshCookie(string token, int days)
    {
        var isHttps = Request.IsHttps;
        Response.Cookies.Append(RefreshCookieName, token, new CookieOptions
        {
            HttpOnly = true,
            Secure = isHttps,
            SameSite = isHttps ? SameSiteMode.None : SameSiteMode.Lax,
            Expires = DateTimeOffset.UtcNow.AddDays(days),
            Path = "/"
        });
    }

    private void ClearRefreshCookie()
    {
        Response.Cookies.Delete(RefreshCookieName, new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps,
            SameSite = Request.IsHttps ? SameSiteMode.None : SameSiteMode.Lax,
            Path = "/"
        });
    }
}
