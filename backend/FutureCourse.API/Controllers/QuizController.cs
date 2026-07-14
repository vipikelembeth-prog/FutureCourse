using FutureCourse.Application.Services;
using FutureCourse.Core.DTOs.Quiz;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class QuizController(QuizService quizService, ILogger<QuizController> logger) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private string UserName => User.FindFirstValue(ClaimTypes.Name) ?? "Student";

    [HttpGet("questions")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetQuestions() =>
        Ok(await quizService.GetQuestionsAsync("After12th"));

    [HttpPost("submit")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> Submit(SubmitQuizDto dto)
    {
        logger.LogInformation("Student {StudentId} submitting quiz", UserId);
        return Ok(await quizService.SubmitQuizAsync(dto, UserId, UserName));
    }

    [HttpGet("results/my")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetMyResults() =>
        Ok(await quizService.GetMyResultsAsync(UserId, UserName));

    [HttpGet("results")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllResults() => Ok(await quizService.GetAllResultsAsync());

    [HttpPost("regenerate")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RegenerateQuestions()
    {
        logger.LogInformation("Admin triggered quiz regeneration");
        var (success, message, count) = await quizService.RegenerateQuestionsAsync("After12th");
        return success ? Ok(new { message, count }) : StatusCode(500, new { message });
    }

    [HttpGet("results/student/{studentId}")]
    [Authorize(Roles = "Counselor,Admin")]
    public async Task<IActionResult> GetStudentResults(int studentId) =>
        Ok(await quizService.GetStudentResultsAsync(studentId));
}
