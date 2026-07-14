using FutureCourse.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController(DashboardService dashboardService, ILogger<DashboardController> logger) : ControllerBase
{
    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AdminDashboard()
    {
        logger.LogInformation("Admin dashboard requested");
        return Ok(await dashboardService.GetAdminDashboardAsync());
    }
}
