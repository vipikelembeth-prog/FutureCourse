using FutureCourse.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CounselorController(CounselorService counselorService, ILogger<CounselorController> logger) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("my-students")]
    [Authorize(Roles = "Counselor")]
    public async Task<IActionResult> GetMyStudents() =>
        Ok(await counselorService.GetMyStudentsAsync(UserId));

    [HttpPost("assign/{studentId}")]
    [Authorize(Roles = "Admin,Counselor")]
    public async Task<IActionResult> AssignStudent(int studentId)
    {
        logger.LogInformation("Counselor {CounselorId} assigning student {StudentId}", UserId, studentId);
        await counselorService.AssignStudentAsync(UserId, studentId);
        return Ok(new { message = "Student assigned." });
    }

    [HttpPost("assign/{counselorId}/student/{studentId}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AssignStudentToCounselor(int counselorId, int studentId)
    {
        logger.LogInformation("Admin {AdminId} assigning student {StudentId} to counselor {CounselorId}", UserId, studentId, counselorId);
        await counselorService.AssignStudentAsync(counselorId, studentId);
        return Ok(new { message = "Student assigned to counselor." });
    }

    [HttpPost("recommend/{studentId}")]
    [Authorize(Roles = "Counselor")]
    public async Task<IActionResult> AddRecommendation(int studentId, [FromBody] string recommendation) =>
        Ok(await counselorService.AddRecommendationAsync(UserId, studentId, recommendation));

    [HttpGet("my-recommendations")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetMyRecommendations() =>
        Ok(await counselorService.GetStudentRecommendationsAsync(UserId));

    [HttpGet("recommendations/{studentId}")]
    [Authorize(Roles = "Student,Counselor,Admin")]
    public async Task<IActionResult> GetRecommendations(int studentId) =>
        Ok(await counselorService.GetStudentRecommendationsAsync(studentId));
}
