using FutureCourse.Core.DTOs.Quiz;
using FutureCourse.Core.DTOs.User;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class CounselorService(
    ICounselorRepository counselorRepo,
    IAuditRepository auditRepo,
    INotificationRepository notificationRepo,
    IUserRepository userRepo,
    IQuizRepository quizRepo,
    IEmailService emailService,
    IConfiguration config,
    ILogger<CounselorService> logger)
{
    private static readonly HttpClient _http = new();

    public async Task<IEnumerable<UserDto>> GetMyStudentsAsync(int counselorId)
    {
        var assignments = await counselorRepo.GetAssignmentsByCounselorAsync(counselorId);
        return assignments.Select(a => new UserDto
        {
            Id = a.Student.Id,
            FullName = a.Student.FullName,
            Email = a.Student.Email,
            Role = "Student",
            Status = a.Student.Status.ToString(),
            CreatedAt = a.CreatedAt
        });
    }

    public async Task AssignStudentAsync(int counselorId, int studentId)
    {
        await counselorRepo.AssignStudentAsync(new CounselorAssignment { CounselorId = counselorId, StudentId = studentId });
        await auditRepo.LogAsync(new AuditLog { UserId = counselorId, Action = "Assign", EntityName = "CounselorAssignment", EntityId = studentId.ToString(), Details = $"Assigned student {studentId}" });
        logger.LogInformation("Counselor {CounselorId} assigned student {StudentId}", counselorId, studentId);

        var student = await userRepo.GetByIdAsync(studentId);
        var counselor = await userRepo.GetByIdAsync(counselorId);
        if (student is not null && counselor is not null)
        {
            await emailService.SendCounselorAssignedAsync(student.Email, student.FullName, counselor.FullName);
            await NotifyN8nStudentAssignedAsync(counselor, student);
        }
    }

    private async Task NotifyN8nStudentAssignedAsync(User counselor, User student)
    {
        var webhookUrl = config["N8n:AssignmentWebhookUrl"];
        if (string.IsNullOrWhiteSpace(webhookUrl))
        {
            return;
        }

        var results = (await quizRepo.GetResultsByStudentAsync(student.Id)).ToList();
        var latest = results.OrderByDescending(r => r.TakenAt).FirstOrDefault();

        string? topCourse = null;
        List<CategoryScoreDto> categoryScores = [];
        if (latest is not null)
        {
            try
            {
                var parsed = JsonSerializer.Deserialize<JsonElement>(latest.ResultData);
                if (parsed.TryGetProperty("recommendations", out var recsEl) && recsEl.ValueKind == JsonValueKind.Array && recsEl.GetArrayLength() > 0)
                {
                    topCourse = recsEl[0].TryGetProperty("courseName", out var nameEl) ? nameEl.GetString() : null;
                }

                if (parsed.TryGetProperty("categoryScores", out var scoresEl))
                {
                    categoryScores = JsonSerializer.Deserialize<List<CategoryScoreDto>>(scoresEl.GetRawText(),
                        new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];
                }
            }
            catch (JsonException ex)
            {
                logger.LogWarning(ex, "Failed to parse quiz result for student {StudentId} while building n8n assignment payload", student.Id);
            }
        }

        try
        {
            var body = JsonSerializer.Serialize(new
            {
                counselorName = counselor.FullName,
                counselorEmail = counselor.Email,
                studentName = student.FullName,
                topCourse,
                categoryScores
            });
            var response = await _http.PostAsync(webhookUrl, new StringContent(body, Encoding.UTF8, "application/json"));

            if (!response.IsSuccessStatusCode)
            {
                logger.LogError("n8n assignment webhook returned {Status} for student {StudentId}", response.StatusCode, student.Id);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to notify n8n assignment webhook for student {StudentId}", student.Id);
        }
    }

    public async Task<object> AddRecommendationAsync(int counselorId, int studentId, string recommendation)
    {
        var (rec, isNew) = await counselorRepo.AddRecommendationAsync(new CounselorRecommendation
        {
            CounselorId = counselorId,
            StudentId = studentId,
            Recommendation = recommendation
        });
        await auditRepo.LogAsync(new AuditLog { UserId = counselorId, Action = isNew ? "Recommend" : "UpdateRecommend", EntityName = "CounselorRecommendation", EntityId = rec.Id.ToString(), Details = $"Recommendation for student {studentId}" });

        await notificationRepo.CreateAsync(new Notification
        {
            UserId = studentId,
            Title = isNew ? "New Recommendation" : "Recommendation Updated",
            Message = isNew
                ? "Your counselor has shared a new recommendation for you. Check your dashboard!"
                : "Your counselor has updated their recommendation for you. Check your dashboard!",
            Type = "success"
        });

        logger.LogInformation("Counselor {CounselorId} {Action} recommendation for student {StudentId}",
            counselorId, isNew ? "added" : "updated", studentId);

        var student = await userRepo.GetByIdAsync(studentId);
        var counselor = await userRepo.GetByIdAsync(counselorId);
        if (student is not null && counselor is not null)
        {
            await emailService.SendCounselorRecommendationAsync(student.Email, student.FullName, counselor.FullName);
        }

        return new { rec.Id, rec.Recommendation, rec.CreatedAt };
    }

    public async Task<IEnumerable<object>> GetStudentRecommendationsAsync(int studentId)
    {
        var recs = await counselorRepo.GetRecommendationsForStudentAsync(studentId);
        return recs.Select(r => new { r.Id, CounselorName = r.Counselor.FullName, r.Recommendation, r.CreatedAt });
    }
}
