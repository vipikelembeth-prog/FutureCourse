using FutureCourse.Core.DTOs.Quiz;
using FutureCourse.Core.DTOs.Roadmap;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class RoadmapService(
    IConfiguration configuration,
    ILogger<RoadmapService> logger) : IRoadmapService
{
    private static readonly HttpClient _http = new();

    public async Task<RoadmapDto?> GenerateRoadmapAsync(List<CategoryScoreDto> scores, List<CourseRecommendationDto> recommendations)
    {
        var apiKey = configuration["Groq:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            return null;
        }

        try
        {
            var topCategory = scores.OrderByDescending(s => s.MatchPercent).First().Category;
            var topCourse = recommendations.FirstOrDefault()?.CourseName ?? topCategory;
            var scoresText = string.Join(", ", scores.Select(s => $"{s.Category}: {s.MatchPercent}%"));
            var coursesText = string.Join(", ", recommendations.Select(r => r.CourseName));

            var prompt = $$$"""
                You are a career guidance AI for Indian students. Generate a detailed 4-phase study roadmap AND specific job suggestions.

                Student's interest scores: {{{scoresText}}}
                Top recommended courses: {{{coursesText}}}
                Top category: {{{topCategory}}}

                Return ONLY valid JSON in this exact format, no markdown:
                {{
                  "careerGoal": "Specific job title (e.g. Software Engineer at top MNC)",
                  "topCategory": "{{{topCategory}}}",
                  "summary": "2 sentence personalized summary about this student's strengths and career potential",
                  "phases": [
                    {{
                      "order": 1,
                      "title": "Foundation (Class 11-12)",
                      "duration": "2 years",
                      "steps": ["Focus on core subjects", "Join coaching if needed", "Build basics"],
                      "exams": ["JEE Main"],
                      "skills": ["Mathematics", "Problem Solving"]
                    }},
                    {{
                      "order": 2,
                      "title": "Entrance Preparation",
                      "duration": "1-2 years",
                      "steps": ["Take mock tests monthly", "Focus on weak topics"],
                      "exams": ["JEE Main", "BITSAT"],
                      "skills": ["Time Management", "Analytical Thinking"]
                    }},
                    {{
                      "order": 3,
                      "title": "College Degree",
                      "duration": "4 years",
                      "steps": ["Learn core subjects deeply", "Build 3+ projects", "Do internships"],
                      "exams": ["GATE (optional)", "Campus Placements"],
                      "skills": ["Technical Skills", "Teamwork", "Communication"]
                    }},
                    {{
                      "order": 4,
                      "title": "Career Launch",
                      "duration": "Ongoing",
                      "steps": ["Apply to top companies", "Build LinkedIn profile", "Keep learning"],
                      "exams": [],
                      "skills": ["Industry Tools", "Leadership", "Networking"]
                    }}
                  ],
                  "jobs": [
                    {{
                      "title": "Junior Software Engineer",
                      "level": "Entry Level",
                      "salaryRange": "₹4L - ₹8L per annum",
                      "description": "Build and maintain software applications at product or service companies",
                      "companies": ["TCS", "Infosys", "Wipro", "Cognizant"],
                      "skills": ["Java", "Python", "SQL", "Git"]
                    }},
                    {{
                      "title": "Software Engineer",
                      "level": "Mid Level",
                      "salaryRange": "₹8L - ₹20L per annum",
                      "description": "Design and develop scalable software solutions with ownership of features",
                      "companies": ["Flipkart", "Swiggy", "Razorpay", "Zoho"],
                      "skills": ["System Design", "APIs", "Cloud", "DSA"]
                    }},
                    {{
                      "title": "Senior Engineer / Tech Lead",
                      "level": "Senior Level",
                      "salaryRange": "₹20L - ₹45L per annum",
                      "description": "Lead engineering teams and drive technical decisions",
                      "companies": ["Google", "Microsoft", "Amazon", "Atlassian"],
                      "skills": ["Architecture", "Mentoring", "Leadership", "Strategy"]
                    }},
                    {{
                      "title": "Data Analyst",
                      "level": "Entry Level",
                      "salaryRange": "₹5L - ₹10L per annum",
                      "description": "Analyze business data and generate insights using tools like Python and SQL",
                      "companies": ["Deloitte", "IBM", "Mu Sigma", "Fractal Analytics"],
                      "skills": ["Python", "SQL", "Excel", "Tableau"]
                    }},
                    {{
                      "title": "Product Manager",
                      "level": "Mid Level",
                      "salaryRange": "₹15L - ₹35L per annum",
                      "description": "Define product roadmap and work with engineering to build impactful features",
                      "companies": ["Meesho", "PhonePe", "Paytm", "BYJU'S"],
                      "skills": ["Product Thinking", "Data Analysis", "Communication", "Agile"]
                    }},
                    {{
                      "title": "Freelance / Consultant",
                      "level": "Any Level",
                      "salaryRange": "₹3L - ₹50L+ per annum",
                      "description": "Work independently on client projects with flexible hours and higher earning potential",
                      "companies": ["Upwork", "Toptal", "Freelancer", "Self-employed"],
                      "skills": ["Domain Expertise", "Client Management", "Self-discipline", "Marketing"]
                    }}
                  ]
                }}

                Make ALL content highly specific to the student's top category: {{{topCategory}}}.
                Adjust exams (NEET for Medicine, CLAT for Law, NID/NIFT for Design, CA for Commerce), job titles, companies, and skills to match that field exactly.
                Return only valid JSON, nothing else.
                """;

            var requestBody = JsonSerializer.Serialize(new
            {
                model = "llama-3.1-8b-instant",
                messages = new[] { new { role = "user", content = prompt } },
                max_tokens = 2000,
                temperature = 0.7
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
                .GetString() ?? "{}";

            return JsonSerializer.Deserialize<RoadmapDto>(json,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Roadmap generation failed");
            return null;
        }
    }
}
