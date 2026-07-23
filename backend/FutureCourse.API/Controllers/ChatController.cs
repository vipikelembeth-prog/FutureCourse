using FutureCourse.Core.DTOs.Chat;
using FutureCourse.Core.Interfaces;
using FutureCourse.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Text.Json;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Student")]
public class ChatController(IChatService chatService, IQuizRepository quizRepo) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private string UserName => User.FindFirstValue(ClaimTypes.Name) ?? "Student";

    [HttpPost]
    public async Task<IActionResult> Chat([FromBody] ChatRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Message))
        {
            return BadRequest(new { message = "Message cannot be empty" });
        }

        // Build student context from latest quiz result
        var studentContext = await BuildStudentContextAsync();

        var reply = await chatService.ChatAsync(request.Message, request.History, studentContext);
        return Ok(new { reply });
    }

    private async Task<string> BuildStudentContextAsync()
    {
        try
        {
            var results = (await quizRepo.GetResultsByStudentAsync(UserId)).ToList();
            if (results.Count == 0)
            {
                return $"Student name: {UserName}. Has not taken the quiz yet.";
            }

            var latest = results.OrderByDescending(r => r.TakenAt).First();
            var parsed = JsonSerializer.Deserialize<JsonElement>(latest.ResultData);

            var scores = parsed.TryGetProperty("categoryScores", out var scoresEl)
                ? string.Join(", ", scoresEl.EnumerateArray()
                    .Select(s => $"{s.GetProperty("category").GetString()}: {s.GetProperty("matchPercent").GetInt32()}%"))
                : "N/A";

            var recs = parsed.TryGetProperty("recommendations", out var recsEl)
                ? string.Join(", ", recsEl.EnumerateArray()
                    .Select(r => r.GetProperty("courseName").GetString()))
                : "N/A";

            return $"""
                Student name: {UserName}
                Quiz taken: {latest.TakenAt:MMMM dd, yyyy}
                Interest scores: {scores}
                Recommended courses: {recs}
                """;
        }
        catch
        {
            return $"Student name: {UserName}";
        }
    }
}
