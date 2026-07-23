using FutureCourse.Core.DTOs.User;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Application.Services;

public class CounselorService(
    ICounselorRepository counselorRepo,
    IAuditRepository auditRepo,
    INotificationRepository notificationRepo,
    IUserRepository userRepo,
    IEmailService emailService,
    ILogger<CounselorService> logger)
{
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
