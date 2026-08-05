using FutureCourse.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Student")]
public class ResumeController(IResumeService resumeService, ILogger<ResumeController> logger) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private string UserEmail => User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
    private string UserName => User.FindFirstValue(ClaimTypes.Name) ?? string.Empty;

    [HttpGet]
    public async Task<IActionResult> GetResumeData()
    {
        try
        {
            var resume = await resumeService.BuildResumeAsync(UserId, UserName, UserEmail);
            if (resume is null)
            {
                return NotFound(new { message = "Please take the quiz first to build your resume." });
            }

            return Ok(resume);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Resume data generation failed");
            return StatusCode(500, new { message = "Failed to build resume data." });
        }
    }
}
