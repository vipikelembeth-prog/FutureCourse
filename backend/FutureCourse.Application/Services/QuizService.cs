using FutureCourse.Core.DTOs.Quiz;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class QuizService(
    IQuizRepository quizRepo,
    ICourseRepository courseRepo,
    IAuditRepository auditRepo,
    IUserRepository userRepo,
    IAiRecommendationService aiService,
    IRoadmapService roadmapService,
    IConfiguration configuration,
    ILogger<QuizService> logger,
    IMemoryCache cache,
    IEmailService emailService,
    IResumeService resumeService,
    IResumePdfService resumePdfService)
{
    private static readonly HttpClient _http = new();

    public async Task<IEnumerable<QuizQuestionDto>> GetQuestionsAsync(string level)
    {
        var key = $"quiz:questions:{level}";
        if (cache.TryGetValue(key, out IEnumerable<QuizQuestionDto>? cached))
        {
            return cached!;
        }

        var questions = (await quizRepo.GetAllQuestionsAsync(level)).Select(q => new QuizQuestionDto
        {
            Id = q.Id,
            QuestionText = q.QuestionText,
            Category = q.Category,
            OrderNumber = q.OrderNumber,
            QuestionType = q.QuestionType,
            Options = q.AnswerOptions.Select(o => new AnswerOptionDto { Id = o.Id, OptionText = o.OptionText }).ToList()
        }).ToList();

        cache.Set(key, questions, TimeSpan.FromHours(24));
        logger.LogInformation("Quiz questions ({Level}) loaded from DB and cached for 24 hours", level);
        return questions;
    }

    public async Task<QuizResultDto> SubmitQuizAsync(SubmitQuizDto dto, int studentId, string studentName)
    {
        var categoryScores = new Dictionary<string, (int score, int max)>();
        int aptitudeCorrect = 0, aptitudeTotal = 0;
        var constraints = new List<ConstraintAnswerDto>();

        foreach (var answer in dto.Answers)
        {
            var option = await quizRepo.GetOptionByIdAsync(answer.SelectedOptionId);
            if (option is null)
            {
                continue;
            }

            var question = option.Question;

            switch (question.QuestionType)
            {
                case "Aptitude":
                    aptitudeTotal++;
                    if (option.Score > 0)
                    {
                        aptitudeCorrect++;
                    }

                    break;
                case "Constraint":
                    constraints.Add(new ConstraintAnswerDto { Key = question.Category, Question = question.QuestionText, Answer = option.OptionText });
                    break;
                default: // Interest
                    var cat = question.Category;
                    if (!categoryScores.ContainsKey(cat))
                    {
                        categoryScores[cat] = (0, 0);
                    }

                    categoryScores[cat] = (categoryScores[cat].score + option.Score, categoryScores[cat].max + 3);
                    break;
            }
        }

        var courses = (await courseRepo.GetAllAsync()).ToList();
        var recommendations = MapToRecommendations(categoryScores, courses);

        // Serialize as DTOs (not raw ValueTuples — System.Text.Json skips tuple fields)
        var scoreDtos = categoryScores.Select(s => new CategoryScoreDto
        {
            Category = s.Key,
            Score = s.Value.score,
            MaxScore = s.Value.max,
            MatchPercent = s.Value.max > 0 ? (int)Math.Round((double)s.Value.score / s.Value.max * 100) : 0
        }).ToList();

        AptitudeScoreDto? aptitudeScore = aptitudeTotal > 0
            ? new AptitudeScoreDto { Correct = aptitudeCorrect, Total = aptitudeTotal, Percent = (int)Math.Round((double)aptitudeCorrect / aptitudeTotal * 100) }
            : null;

        var topStream = scoreDtos.OrderByDescending(s => s.MatchPercent).FirstOrDefault()?.Category ?? "";
        var constraintNotes = BuildConstraintNotes(constraints, topStream);

        var aiInsight = await GetAiInsightSafeAsync(scoreDtos, recommendations);
        var roadmap = await GenerateRoadmapSafeAsync(scoreDtos, recommendations);

        var resultData = JsonSerializer.Serialize(new { categoryScores = scoreDtos, recommendations, aiInsight, roadmap, aptitudeScore, constraints, constraintNotes });
        var result = await quizRepo.SaveResultAsync(new QuizResult { StudentId = studentId, ResultData = resultData });
        await auditRepo.LogAsync(new AuditLog { UserId = studentId, Action = "TakeQuiz", EntityName = "QuizResult", EntityId = result.Id.ToString(), Details = "Quiz submitted" });

        logger.LogInformation("Student {StudentId} submitted quiz, result {ResultId}", studentId, result.Id);

        var student = await userRepo.GetByIdAsync(studentId);
        if (student is not null)
        {
            var topCourse = recommendations.FirstOrDefault()?.CourseName ?? "your matched course";
            await emailService.SendQuizResultsReadyAsync(student.Email, studentName, topCourse);
            await NotifyN8nResumeReadyAsync(student, studentName);
        }

        return BuildResultDto(result.Id, studentName, result.TakenAt, categoryScores, recommendations, aiInsight, aptitudeScore, constraints, constraintNotes);
    }

    private async Task NotifyN8nResumeReadyAsync(User student, string studentName)
    {
        var webhookUrl = configuration["N8n:ResumeReadyWebhookUrl"];
        if (string.IsNullOrWhiteSpace(webhookUrl))
        {
            return;
        }

        try
        {
            var resume = await resumeService.BuildResumeAsync(student.Id, studentName, student.Email);
            if (resume is null)
            {
                return;
            }

            var pdfBase64 = Convert.ToBase64String(resumePdfService.Generate(resume));
            var adminEmail = configuration["Notifications:AdminEmail"] ?? "";

            var body = JsonSerializer.Serialize(new
            {
                studentName,
                studentEmail = student.Email,
                adminEmail,
                pdfBase64
            });
            var response = await _http.PostAsync(webhookUrl, new StringContent(body, Encoding.UTF8, "application/json"));

            if (!response.IsSuccessStatusCode)
            {
                logger.LogError("n8n resume-ready webhook returned {Status} for student {StudentId}", response.StatusCode, student.Id);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to notify n8n resume-ready webhook for student {StudentId}", student.Id);
        }
    }

    private static List<string> BuildConstraintNotes(List<ConstraintAnswerDto> constraints, string topStream)
    {
        var notes = new List<string>();
        string? Answer(string key) => constraints.FirstOrDefault(c => c.Key == key)?.Answer;

        var budget = Answer("Budget");
        if (budget is not null && budget.Contains("Tight", StringComparison.OrdinalIgnoreCase) &&
            (topStream is "Science-PCB" or "Design"))
        {
            notes.Add("Your top match often involves high-cost specializations (medical/design courses). Since you flagged budget as tight, look into government-quota seats or scholarship options early.");
        }

        var relocation = Answer("Relocation");
        if (relocation is not null && relocation.Contains("hometown", StringComparison.OrdinalIgnoreCase))
        {
            notes.Add("You indicated you'd prefer to stay in your hometown — check which recommended colleges are actually available locally before committing to a course.");
        }

        var family = Answer("FamilyExpectation");
        if (family is not null && family.Contains("strong pressure", StringComparison.OrdinalIgnoreCase))
        {
            notes.Add("You mentioned strong family pressure toward a specific path. Consider discussing your quiz results with your counselor to help align your interests with family expectations.");
        }

        var timeline = Answer("Timeline");
        if (timeline is not null && timeline.Contains("earning as soon as possible", StringComparison.OrdinalIgnoreCase) && topStream == "Science-PCB")
        {
            notes.Add("Medical courses typically take 5+ years before you start earning. Since you'd prefer to start working sooner, also consider shorter allied-health or Science-PCM options.");
        }

        var exposure = Answer("Exposure");
        if (exposure is not null && exposure.Contains("assumption", StringComparison.OrdinalIgnoreCase))
        {
            notes.Add("You haven't yet spoken to someone actually working in your top interest area — try to shadow or informally interview a professional before finalizing your choice.");
        }

        return notes;
    }

    public async Task<IEnumerable<QuizResultDto>> GetMyResultsAsync(int studentId, string studentName)
    {
        var results = await quizRepo.GetResultsByStudentAsync(studentId);
        return results.Select(r => ParseResult(r, studentName));
    }

    public async Task<IEnumerable<QuizResultDto>> GetAllResultsAsync()
    {
        var results = await quizRepo.GetAllResultsAsync();
        return results.Select(r => ParseResult(r, r.Student?.FullName ?? "Unknown"));
    }

    public async Task<IEnumerable<QuizResultDto>> GetStudentResultsAsync(int studentId)
    {
        var results = await quizRepo.GetResultsByStudentAsync(studentId);
        var student = await userRepo.GetByIdAsync(studentId);
        var name = student?.FullName ?? "Unknown";
        return results.Select(r => ParseResult(r, name));
    }

    private async Task<AiCourseInsightDto?> GetAiInsightSafeAsync(List<CategoryScoreDto> scores, List<CourseRecommendationDto> recs)
    {
        try
        {
            var json = await aiService.GetAiInsightAsync(scores, recs);
            if (string.IsNullOrWhiteSpace(json))
            {
                return null;
            }

            return JsonSerializer.Deserialize<AiCourseInsightDto>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "AI insight skipped — using algorithmic recommendations only");
            return null;
        }
    }

    private async Task<Core.DTOs.Roadmap.RoadmapDto?> GenerateRoadmapSafeAsync(List<CategoryScoreDto> scores, List<CourseRecommendationDto> recs)
    {
        try
        {
            return await roadmapService.GenerateRoadmapAsync(scores, recs);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Roadmap pre-generation skipped — will generate on demand");
            return null;
        }
    }

    internal static List<CourseRecommendationDto> MapToRecommendations(
        Dictionary<string, (int score, int max)> scores, List<Course> courses)
    {
        // Map quiz categories → Plus Two stream values stored on Course.Stream
        var quizToStream = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            ["Science-PCM"] = "Science-PCM",
            ["Science-PCB"] = "Science-PCB",
            ["Commerce"] = "Commerce",
            ["Humanities"] = "Arts",
            ["Design"] = "Design",
            // legacy fallbacks
            ["Math"] = "Science-PCM",
            ["Biology"] = "Science-PCB",
            ["Arts"] = "Arts",
            ["Language"] = "Arts",
            ["Business"] = "Commerce",
            ["Analytical"] = "Science-PCM",
            ["Scientific"] = "Science-PCB",
            ["Creative"] = "Design",
            ["Social"] = "Arts",
            ["Technical"] = "Science-PCM"
        };

        // Aggregate quiz scores per stream
        var streamScores = new Dictionary<string, (int score, int max)>();
        foreach (var (cat, val) in scores)
        {
            if (!quizToStream.TryGetValue(cat, out var stream))
            {
                continue;
            }

            streamScores.TryGetValue(stream, out var cur);
            streamScores[stream] = (cur.score + val.score, cur.max + val.max);
        }

        // Order streams by match percentage
        var orderedStreams = streamScores
            .OrderByDescending(s => s.Value.max > 0 ? (double)s.Value.score / s.Value.max : 0)
            .ToList();

        var result = new List<CourseRecommendationDto>();
        var usedCourseIds = new HashSet<int>();
        var usedCourseCategories = new HashSet<string>();

        for (int si = 0; si < orderedStreams.Count; si++)
        {
            if (result.Count >= 3)
            {
                break;
            }

            var stream = orderedStreams[si].Key;
            var sv = orderedStreams[si].Value;
            var matchPct = sv.max > 0 ? (int)Math.Round((double)sv.score / sv.max * 100) : 0;
            int slotsForThisStream = si == 0 ? 2 : 1; // top stream gets 2 slots, others 1
            int addedThisStream = 0;

            var streamCourses = courses
                .Where(c => c.Stream == stream && !usedCourseIds.Contains(c.Id))
                .ToList();

            foreach (var course in streamCourses)
            {
                if (result.Count >= 3 || addedThisStream >= slotsForThisStream)
                {
                    break;
                }

                var catKey = stream + ":" + course.Category.ToString();
                if (usedCourseCategories.Contains(catKey))
                {
                    continue;
                }

                usedCourseCategories.Add(catKey);
                usedCourseIds.Add(course.Id);
                addedThisStream++;
                result.Add(new CourseRecommendationDto
                {
                    CourseId = course.Id,
                    CourseName = course.Name,
                    Category = stream,
                    MatchPercent = Math.Max(matchPct - result.Count * 5, matchPct - 15),
                    SalaryRange = course.SalaryRange,
                    TopColleges = course.CollegeSuggestions.Take(3).Select(c => c.Name).ToList()
                });
            }
        }

        // Fill any remaining slots if needed
        if (result.Count < 3)
        {
            var topStream = orderedStreams.FirstOrDefault().Key;
            foreach (var course in courses.Where(c => c.Stream == topStream && !usedCourseIds.Contains(c.Id)))
            {
                if (result.Count >= 3)
                {
                    break;
                }

                usedCourseIds.Add(course.Id);
                result.Add(new CourseRecommendationDto
                {
                    CourseId = course.Id,
                    CourseName = course.Name,
                    Category = topStream,
                    MatchPercent = Math.Max((streamScores.TryGetValue(topStream, out var ts) && ts.max > 0
                        ? (int)Math.Round((double)ts.score / ts.max * 100) : 0) - result.Count * 5, 50),
                    SalaryRange = course.SalaryRange,
                    TopColleges = course.CollegeSuggestions.Take(3).Select(c => c.Name).ToList()
                });
            }
        }

        return result;
    }

    private QuizResultDto ParseResult(QuizResult r, string name)
    {
        try
        {
            using var doc = JsonDocument.Parse(r.ResultData);
            var root = doc.RootElement;

            var scores = new List<CategoryScoreDto>();
            if (root.TryGetProperty("categoryScores", out var csElem))
            {
                if (csElem.ValueKind == JsonValueKind.Array)
                {
                    // Current format: array of CategoryScoreDto objects
                    foreach (var item in csElem.EnumerateArray())
                    {
                        int score = item.TryGetProperty("Score", out var sc) ? sc.GetInt32() : 0;
                        int max = item.TryGetProperty("MaxScore", out var ms) ? ms.GetInt32() : 0;
                        int pct = item.TryGetProperty("MatchPercent", out var mp) ? mp.GetInt32()
                                    : (max > 0 ? (int)Math.Round((double)score / max * 100) : 0);
                        scores.Add(new CategoryScoreDto
                        {
                            Category = item.TryGetProperty("Category", out var cat) ? cat.GetString() ?? "" : "",
                            Score = score,
                            MaxScore = max,
                            MatchPercent = pct
                        });
                    }
                }
                else if (csElem.ValueKind == JsonValueKind.Object)
                {
                    // Legacy format: dict with ValueTuples serialized as {} (scores will be 0 — retake quiz to fix)
                    foreach (var prop in csElem.EnumerateObject())
                    {
                        int score = prop.Value.TryGetProperty("Item1", out var i1) ? i1.GetInt32() : 0;
                        int max = prop.Value.TryGetProperty("Item2", out var i2) ? i2.GetInt32() : 0;
                        scores.Add(new CategoryScoreDto
                        {
                            Category = prop.Name,
                            Score = score,
                            MaxScore = max,
                            MatchPercent = max > 0 ? (int)Math.Round((double)score / max * 100) : 0
                        });
                    }
                }
            }

            var recs = new List<CourseRecommendationDto>();
            if (root.TryGetProperty("recommendations", out var recsElem))
            {
                foreach (var rec in recsElem.EnumerateArray())
                {
                    var colleges = rec.TryGetProperty("TopColleges", out var tc)
                        ? tc.EnumerateArray().Select(c => c.GetString() ?? "").ToList()
                        : new List<string>();
                    recs.Add(new CourseRecommendationDto
                    {
                        CourseId = rec.TryGetProperty("CourseId", out var cid) && cid.ValueKind == JsonValueKind.Number ? cid.GetInt32() : null,
                        CourseName = rec.TryGetProperty("CourseName", out var cn) ? cn.GetString() ?? "" : "",
                        Category = rec.TryGetProperty("Category", out var cat) ? cat.GetString() ?? "" : "",
                        MatchPercent = rec.TryGetProperty("MatchPercent", out var mp) ? mp.GetInt32() : 0,
                        SalaryRange = rec.TryGetProperty("SalaryRange", out var sr) ? sr.GetString() ?? "" : "",
                        TopColleges = colleges
                    });
                }
            }

            AiCourseInsightDto? aiInsight = null;
            if (root.TryGetProperty("aiInsight", out var aiElem) && aiElem.ValueKind == JsonValueKind.Object)
            {
                aiInsight = JsonSerializer.Deserialize<AiCourseInsightDto>(aiElem.GetRawText(), new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            }

            AptitudeScoreDto? aptitudeScore = null;
            if (root.TryGetProperty("aptitudeScore", out var apElem) && apElem.ValueKind == JsonValueKind.Object)
            {
                aptitudeScore = JsonSerializer.Deserialize<AptitudeScoreDto>(apElem.GetRawText(), new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            }

            var constraints = new List<ConstraintAnswerDto>();
            if (root.TryGetProperty("constraints", out var conElem) && conElem.ValueKind == JsonValueKind.Array)
            {
                constraints = JsonSerializer.Deserialize<List<ConstraintAnswerDto>>(conElem.GetRawText(), new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];
            }

            var constraintNotes = new List<string>();
            if (root.TryGetProperty("constraintNotes", out var noteElem) && noteElem.ValueKind == JsonValueKind.Array)
            {
                constraintNotes = noteElem.EnumerateArray().Select(n => n.GetString() ?? "").ToList();
            }

            return new QuizResultDto
            {
                Id = r.Id,
                StudentName = name,
                TakenAt = r.TakenAt,
                CategoryScores = scores,
                Recommendations = recs,
                AiInsight = aiInsight,
                AptitudeScore = aptitudeScore,
                Constraints = constraints,
                ConstraintNotes = constraintNotes
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to parse quiz result {ResultId} for student {StudentName}", r.Id, name);
            return new QuizResultDto { Id = r.Id, StudentName = name, TakenAt = r.TakenAt };
        }
    }

    public async Task<(bool success, string message, int count)> RegenerateQuestionsAsync(string level = "After12th")
    {
        var apiKey = configuration["Groq:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            return (false, "Groq API key not configured.", 0);
        }

        try
        {
            var prompt = @"You are an expert career counselor for Indian students who have completed SSLC (Class 10). Generate 25 scenario-based career interest quiz questions to help them choose their Plus Two stream and future career path.

Use exactly these 5 categories (5 questions each):
- Science-PCM: interest in Physics, Maths, Engineering, Computers, Technology
- Science-PCB: interest in Biology, Medicine, Healthcare, Life Sciences, Research
- Commerce: interest in Business, Finance, Economics, Trade, Entrepreneurship
- Humanities: interest in Law, Journalism, Psychology, Social Work, Literature, Civil Services
- Design: interest in Graphic Design, Animation, Architecture, Fashion, Interior Design, UX/UI

Rules:
- Questions MUST be scenario-based — present a real-life situation, NOT a direct career question like ""which career do you want""
- Reference real SSLC experience: subjects, school projects, daily life situations
- Language must be simple and clear for a 15-17 year old Indian student
- Mention real Indian exams where relevant: JEE, NEET, CLAT, CA Foundation, CUET, NID, NIFT, CEED
- Each question has exactly 4 options with scores 3, 2, 1, 0
- Score 3 = strongly indicates that category; Score 0 = does not indicate it at all
- Do NOT ask the same question in two different categories
- Avoid confidence/extroversion tests — test genuine interest and aptitude instead

Return ONLY a valid JSON array, no markdown, no extra text:
[
  {
    ""questionText"": ""Question text here"",
    ""category"": ""Science-PCM"",
    ""orderNumber"": 1,
    ""answerOptions"": [
      { ""optionText"": ""Option A"", ""score"": 3 },
      { ""optionText"": ""Option B"", ""score"": 2 },
      { ""optionText"": ""Option C"", ""score"": 1 },
      { ""optionText"": ""Option D"", ""score"": 0 }
    ]
  }
]

Generate exactly 25 questions (5 per category, ordered Science-PCM 1-5, Science-PCB 6-10, Commerce 11-15, Humanities 16-20, Design 21-25). Return only valid JSON.";

            var requestBody = JsonSerializer.Serialize(new
            {
                model = "llama-3.1-8b-instant",
                messages = new[] { new { role = "user", content = prompt } },
                max_tokens = 4500,
                temperature = 0.8
            });

            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
            var request = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

            var response = await http.SendAsync(request);
            var rawBody = await response.Content.ReadAsStringAsync();
            if (!response.IsSuccessStatusCode)
            {
                logger.LogError("Groq API error {Status}: {Body}", (int)response.StatusCode, rawBody[..Math.Min(500, rawBody.Length)]);
                return (false, "AI service is temporarily unavailable. Please try again later.", 0);
            }

            using var doc = JsonDocument.Parse(rawBody);
            var json = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? "";

            // Extract JSON array robustly — find first '[' and last ']'
            var start = json.IndexOf('[');
            var end = json.LastIndexOf(']');
            if (start == -1 || end == -1 || end <= start)
            {
                logger.LogError("Groq response missing JSON array. Preview: {Preview}", json[..Math.Min(300, json.Length)]);
                return (false, "AI returned an unexpected response. Please try again.", 0);
            }
            json = json[start..(end + 1)];

            var aiQuestions = JsonSerializer.Deserialize<List<AiQuestionDto>>(json,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];

            if (aiQuestions.Count == 0)
            {
                return (false, "AI returned an empty array.", 0);
            }

            var questions = aiQuestions.Select((q, i) => new QuizQuestion
            {
                QuestionText = q.QuestionText,
                Category = q.Category,
                OrderNumber = q.OrderNumber > 0 ? q.OrderNumber : i + 1,
                Level = level,
                AnswerOptions = q.AnswerOptions.Select(o => new QuizAnswerOption
                {
                    OptionText = o.OptionText,
                    Score = o.Score
                }).ToList()
            }).ToList();

            await quizRepo.ReplaceQuestionsAsync(questions, level);
            cache.Remove($"quiz:questions:{level}");
            logger.LogInformation("Quiz regenerated for level {Level} with {Count} AI questions", level, questions.Count);
            return (true, $"Quiz regenerated for {level} with {questions.Count} questions.", questions.Count);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Quiz regeneration failed for level {Level}", level);
            return (false, "Quiz regeneration failed. Please try again later.", 0);
        }
    }

    private static QuizResultDto BuildResultDto(int id, string name, DateTime takenAt,
        Dictionary<string, (int score, int max)> scores, List<CourseRecommendationDto> recs, AiCourseInsightDto? aiInsight,
        AptitudeScoreDto? aptitudeScore, List<ConstraintAnswerDto> constraints, List<string> constraintNotes) => new()
        {
            Id = id,
            StudentName = name,
            TakenAt = takenAt,
            CategoryScores = scores.Select(s => new CategoryScoreDto
            {
                Category = s.Key,
                Score = s.Value.score,
                MaxScore = s.Value.max,
                MatchPercent = s.Value.max > 0 ? (int)Math.Round((double)s.Value.score / s.Value.max * 100) : 0
            }).ToList(),
            Recommendations = recs,
            AiInsight = aiInsight,
            AptitudeScore = aptitudeScore,
            Constraints = constraints,
            ConstraintNotes = constraintNotes
        };
}
