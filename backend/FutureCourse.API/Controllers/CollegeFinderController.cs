using FutureCourse.Core.DTOs.College;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CollegeFinderController(
    IConfiguration configuration,
    ILogger<CollegeFinderController> logger) : ControllerBase
{
    private static readonly HttpClient _http = new();

    [HttpPost("search")]
    public async Task<IActionResult> Search([FromBody] CollegeSearchRequestDto request)
    {
        var apiKey = configuration["Groq:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            return StatusCode(503, new { message = "AI service unavailable." });
        }

        try
        {
            var filters = new List<string>();
            if (!string.IsNullOrEmpty(request.Course))
            {
                filters.Add($"Course: {request.Course}");
            }

            if (!string.IsNullOrEmpty(request.State))
            {
                filters.Add($"State: {request.State}");
            }

            if (!string.IsNullOrEmpty(request.Exam))
            {
                filters.Add($"Entrance Exam: {request.Exam}");
            }

            if (!string.IsNullOrEmpty(request.Type))
            {
                filters.Add($"College Type: {request.Type}");
            }

            if (!string.IsNullOrEmpty(request.Query))
            {
                filters.Add($"Search: {request.Query}");
            }

            var filterText = filters.Count > 0
                ? string.Join(", ", filters)
                : "All courses, all states, top colleges in India";

            var prompt = $$$"""
                You are a college admission expert for India. Generate a list of 8 real Indian colleges matching these filters:
                {{{filterText}}}

                Return ONLY a valid JSON array, no markdown, no extra text:
                [
                  {{
                    "name": "Full college name",
                    "city": "City name",
                    "state": "State name",
                    "courseCategory": "e.g. Engineering / Medicine / Law / Design / Commerce / Arts / Science",
                    "feesPerYear": "e.g. ₹2,00,000 - ₹3,00,000",
                    "entranceExam": "e.g. JEE Advanced, NEET, CLAT",
                    "collegeType": "Government or Private",
                    "nirfRank": 5,
                    "website": "college website domain",
                    "highlights": "One sentence about what makes this college special"
                  }}
                ]

                Rules:
                - Use only REAL colleges that exist in India
                - Match the filters accurately
                - Include a mix of top and mid-tier colleges
                - nirfRank should be a number (0 if not ranked)
                - Return exactly 8 colleges
                - Return only valid JSON array
                """;

            var requestBody = JsonSerializer.Serialize(new
            {
                model = "llama-3.1-8b-instant",
                messages = new[] { new { role = "user", content = prompt } },
                max_tokens = 2000,
                temperature = 0.5
            });

            var httpRequest = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions");
            httpRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            httpRequest.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

            var response = await _http.SendAsync(httpRequest);
            response.EnsureSuccessStatusCode();

            using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            var json = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? "[]";

            // Strip markdown if AI wraps in ```json
            json = json.Trim();
            if (json.StartsWith("```", StringComparison.Ordinal))
            {
                json = json.Split('\n').Skip(1).TakeWhile(l => !l.StartsWith("```", StringComparison.Ordinal)).Aggregate((a, b) => a + "\n" + b);
            }

            var colleges = JsonSerializer.Deserialize<List<CollegeDto>>(json,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];

            return Ok(colleges);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "College finder failed");
            return StatusCode(500, new { message = "Unable to fetch college suggestions right now. Please try again." });
        }
    }
}
