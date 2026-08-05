using FutureCourse.Core.DTOs.Quiz;
using FutureCourse.Core.DTOs.Resume;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class ResumeService(
    IQuizRepository quizRepo,
    IConfiguration configuration,
    ILogger<ResumeService> logger) : IResumeService
{
    private static readonly HttpClient _http = new();

    private static readonly Dictionary<string, List<string>> ExamMap = new(StringComparer.OrdinalIgnoreCase)
    {
        ["Engineering"] = ["JEE Main", "JEE Advanced", "BITSAT", "VITEEE"],
        ["Medicine"] = ["NEET UG", "AIIMS", "JIPMER"],
        ["Law"] = ["CLAT", "AILET", "LSAT India"],
        ["Design"] = ["NID DAT", "NIFT", "UCEED"],
        ["Commerce"] = ["CA Foundation", "CMA Foundation", "CUET"],
        ["Arts"] = ["CUET", "BHU UET", "JMI Entrance"],
        ["Science"] = ["CUET", "IISc", "IISER Aptitude Test"],
    };

    private static readonly Dictionary<string, List<string>> SkillMap = new(StringComparer.OrdinalIgnoreCase)
    {
        ["Engineering"] = ["Data Structures", "Algorithms", "Python / C++", "Mathematics", "Problem Solving"],
        ["Medicine"] = ["Biology", "Chemistry", "Anatomy Basics", "Patient Communication", "Research Skills"],
        ["Law"] = ["Legal Reasoning", "English Communication", "Current Affairs", "Logical Thinking", "Research"],
        ["Design"] = ["Adobe Illustrator", "Sketching", "Color Theory", "UX Thinking", "Creativity"],
        ["Commerce"] = ["Accounting", "Economics", "Tally/Excel", "Financial Analysis", "Communication"],
        ["Arts"] = ["Creative Writing", "Critical Thinking", "Communication", "Research", "Languages"],
        ["Science"] = ["Mathematics", "Data Analysis", "Lab Skills", "Python", "Scientific Writing"],
    };

    public async Task<ResumeDto?> BuildResumeAsync(int studentId, string studentName, string studentEmail)
    {
        var results = (await quizRepo.GetResultsByStudentAsync(studentId)).ToList();
        if (results.Count == 0)
        {
            return null;
        }

        var latest = results.OrderByDescending(r => r.TakenAt).First();
        var parsed = JsonSerializer.Deserialize<JsonElement>(latest.ResultData);

        var scores = parsed.TryGetProperty("categoryScores", out var scoresEl)
            ? JsonSerializer.Deserialize<List<CategoryScoreDto>>(scoresEl.GetRawText(),
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? []
            : new List<CategoryScoreDto>();

        var recs = parsed.TryGetProperty("recommendations", out var recsEl)
            ? JsonSerializer.Deserialize<List<CourseRecommendationDto>>(recsEl.GetRawText(),
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? []
            : new List<CourseRecommendationDto>();

        var topCategory = scores.OrderByDescending(s => s.MatchPercent).FirstOrDefault()?.Category ?? "General";
        var objective = await GenerateObjectiveAsync(topCategory, scores, recs);

        return new ResumeDto
        {
            FullName = studentName,
            Email = studentEmail,
            CareerObjective = objective,
            TopCareer = topCategory,
            InterestProfile = scores.OrderByDescending(s => s.MatchPercent)
                .Select(s => new ResumeCategoryDto { Category = s.Category, MatchPercent = s.MatchPercent }).ToList(),
            RecommendedCareers = recs.Select(r => new ResumeRecommendationDto
            {
                CourseName = r.CourseName,
                MatchPercent = r.MatchPercent,
                SalaryRange = r.SalaryRange
            }).ToList(),
            TargetExams = ExamMap.TryGetValue(topCategory, out var exams) ? exams : ["CUET", "University Entrance"],
            SkillsToLearn = SkillMap.TryGetValue(topCategory, out var skills) ? skills : ["Communication", "Problem Solving", "Teamwork"]
        };
    }

    private async Task<string> GenerateObjectiveAsync(string topCategory, List<CategoryScoreDto> scores, List<CourseRecommendationDto> recs)
    {
        var apiKey = configuration["Groq:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            return $"A motivated student with strong interest in {topCategory}, seeking to build a successful career through dedicated learning and skill development.";
        }

        try
        {
            var scoresText = string.Join(", ", scores.Select(s => $"{s.Category}: {s.MatchPercent}%"));
            var topCourse = recs.FirstOrDefault()?.CourseName ?? topCategory;

            var prompt = $"Write a 2-sentence professional career objective for a student resume. The student has strong interest in {topCategory} (scores: {scoresText}) and is targeting a career in {topCourse}. Be specific, professional, and encouraging. Return only the 2 sentences, no labels or extra text.";

            var requestBody = JsonSerializer.Serialize(new
            {
                model = "llama-3.1-8b-instant",
                messages = new[] { new { role = "user", content = prompt } },
                max_tokens = 150,
                temperature = 0.7
            });

            var request = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

            var response = await _http.SendAsync(request);
            response.EnsureSuccessStatusCode();

            using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            return doc.RootElement.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString()
                ?? $"A motivated student with strong interest in {topCategory}.";
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Resume objective generation failed, using fallback text");
            return $"A motivated student with strong interest in {topCategory}, seeking to build a successful career through dedicated learning and skill development.";
        }
    }
}
