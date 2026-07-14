using FutureCourse.Core.DTOs.Course;
using FutureCourse.Core.DTOs.Quiz;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class AiRecommendationService(
    IConfiguration configuration,
    ILogger<AiRecommendationService> logger) : IAiRecommendationService
{
    private static readonly HttpClient _http = new();

    public async Task<string> GetAiInsightAsync(List<CategoryScoreDto> scores, List<CourseRecommendationDto> recommendations)
    {
        var apiKey = configuration["Groq:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            logger.LogWarning("Groq API key not configured â€” skipping AI insight");
            return string.Empty;
        }

        try
        {
            var scoresText = string.Join(", ", scores.Select(s => $"{s.Category}: {s.Score}/{s.MaxScore} ({s.MatchPercent}%)"));
            var recsText = string.Join(", ", recommendations.Select(r => $"{r.CourseName} ({r.MatchPercent}% match)"));

            var prompt = $$"""
                You are a career guidance counselor AI. A student just completed an interest assessment quiz.

                Their category scores are:
                {{scoresText}}

                The system initially recommended these courses:
                {{recsText}}

                Based on these scores, provide a personalized career guidance response in the following JSON format:
                {
                  "insight": "A 2-3 sentence personalized summary of the student's strengths and career potential",
                  "aiRecommendations": [
                    {
                      "courseName": "Course name",
                      "reason": "Why this course suits this student based on their specific scores",
                      "careerPaths": "3-4 specific job titles separated by commas"
                    }
                  ]
                }

                Provide exactly 3 aiRecommendations. Be specific, encouraging, and practical.
                Return only valid JSON, no markdown, no extra text.
                """;

            var requestBody = JsonSerializer.Serialize(new
            {
                model = "llama-3.1-8b-instant",
                messages = new[] { new { role = "user", content = prompt } },
                max_tokens = 800,
                temperature = 0.7
            });

            var request = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

            var response = await _http.SendAsync(request);
            response.EnsureSuccessStatusCode();

            using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            return doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? string.Empty;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Groq AI recommendation service failed");
            return string.Empty;
        }
    }

    public async Task<List<AiPopularCourseDto>> GetPopularCoursesAsync(List<string> existingCourseNames)
    {
        var apiKey = configuration["Groq:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            logger.LogWarning("Groq API key not configured â€” skipping popular courses");
            return [];
        }

        try
        {
            var existing = string.Join(", ", existingCourseNames);
            var prompt = $$"""
                You are a career counselor AI for Indian students. The platform already has these courses:
                {{existing}}

                Suggest 6 popular and trending career courses in India that are NOT in the list above.
                Focus on emerging fields with high job demand in 2024-2025.

                Return only valid JSON array (no markdown, no extra text):
                [
                  {
                    "name": "Course name",
                    "category": "One of: Engineering, Medicine, Arts, Commerce, Science, Law, Design",
                    "description": "2 sentence description of the course and what students learn",
                    "salaryRange": "e.g. â‚¹5L - â‚¹25L per year",
                    "careerPaths": "3-4 job titles separated by commas",
                    "whyTrending": "One sentence on why this course is in demand right now"
                  }
                ]
                """;

            var requestBody = JsonSerializer.Serialize(new
            {
                model = "llama-3.1-8b-instant",
                messages = new[] { new { role = "user", content = prompt } },
                max_tokens = 1200,
                temperature = 0.8
            });

            var request = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

            var response = await _http.SendAsync(request);
            response.EnsureSuccessStatusCode();

            using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            var json = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? "[]";

            return JsonSerializer.Deserialize<List<AiPopularCourseDto>>(json,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Groq popular courses service failed");
            return [];
        }
    }
}
