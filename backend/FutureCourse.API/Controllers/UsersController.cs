using FutureCourse.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController(UserService userService, ILogger<UsersController> logger) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll() => Ok(await userService.GetAllAsync());

    [HttpGet("pending")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetPending() => Ok(await userService.GetPendingAsync());

    [HttpGet("students")]
    [Authorize(Roles = "Admin,Counselor")]
    public async Task<IActionResult> GetStudents() => Ok(await userService.GetStudentsAsync());

    [HttpGet("counselors")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetCounselors() => Ok(await userService.GetCounselorsAsync());

    [HttpPut("{id}/approve")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Approve(int id)
    {
        logger.LogInformation("Admin {AdminId} approving user {UserId}", UserId, id);
        var (success, message) = await userService.ApproveAsync(id, UserId);
        return success ? Ok(new { message }) : NotFound(new { message });
    }

    [HttpPut("{id}/reject")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Reject(int id)
    {
        logger.LogInformation("Admin {AdminId} rejecting user {UserId}", UserId, id);
        var (success, message) = await userService.RejectAsync(id, UserId);
        return success ? Ok(new { message }) : NotFound(new { message });
    }
}
