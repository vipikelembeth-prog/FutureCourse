using FutureCourse.Core.Interfaces;
using FutureCourse.Core.DTOs.Roadmap;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Text.Json;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Student")]
public class RoadmapController(IRoadmapService roadmapService, IQuizRepository quizRepo) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetRoadmap()
    {
        var results = (await quizRepo.GetResultsByStudentAsync(UserId)).ToList();
        if (results.Count == 0)
        {
            return NotFound(new { message = "Please take the quiz first to generate your roadmap." });
        }

        var latest = results.OrderByDescending(r => r.TakenAt).First();

        try
        {
            var parsed = JsonSerializer.Deserialize<JsonElement>(latest.ResultData);

            // Return cached roadmap if available (generated at quiz submission time)
            if (parsed.TryGetProperty("roadmap", out var roadmapEl) && roadmapEl.ValueKind == JsonValueKind.Object)
            {
                var cached = JsonSerializer.Deserialize<RoadmapDto>(roadmapEl.GetRawText(),
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                if (cached?.Phases?.Count > 0)
                {
                    return Ok(cached);
                }
            }

            // Fallback: generate live for old results that don't have a cached roadmap
            var scores = parsed.TryGetProperty("categoryScores", out var scoresEl)
                ? JsonSerializer.Deserialize<List<Core.DTOs.Quiz.CategoryScoreDto>>(scoresEl.GetRawText(),
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? []
                : new List<Core.DTOs.Quiz.CategoryScoreDto>();

            var recs = parsed.TryGetProperty("recommendations", out var recsEl)
                ? JsonSerializer.Deserialize<List<Core.DTOs.Quiz.CourseRecommendationDto>>(recsEl.GetRawText(),
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? []
                : new List<Core.DTOs.Quiz.CourseRecommendationDto>();

            var roadmap = await roadmapService.GenerateRoadmapAsync(scores, recs);
            if (roadmap is null)
            {
                return StatusCode(503, new { message = "Roadmap generation is temporarily unavailable. Please try again later." });
            }

            return Ok(roadmap);
        }
        catch (Exception)
        {
            return StatusCode(500, new { message = "Failed to load roadmap. Please retake the quiz." });
        }
    }
}
