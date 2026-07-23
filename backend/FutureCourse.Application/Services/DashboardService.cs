using FutureCourse.Core.DTOs.Dashboard;
using FutureCourse.Core.Enums;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class DashboardService(
    IUserRepository userRepo,
    ICourseRepository courseRepo,
    IQuizRepository quizRepo,
    IAuditRepository auditRepo,
    ILogger<DashboardService> logger,
    IMemoryCache cache)
{
    private const string AdminDashboardCacheKey = "dashboard:admin";

    public async Task<AdminDashboardDto> GetAdminDashboardAsync()
    {
        if (cache.TryGetValue(AdminDashboardCacheKey, out AdminDashboardDto? cached))
        {
            return cached!;
        }

        var allUsers = (await userRepo.GetAllAsync()).ToList();
        var allResults = (await quizRepo.GetAllResultsAsync()).ToList();
        var recentLogs = (await auditRepo.GetRecentAsync(10)).ToList();

        var popularCourses = allResults
            .SelectMany(r => ParseCourseNames(r.Id, r.ResultData))
            .GroupBy(c => c).OrderByDescending(g => g.Count()).Take(5)
            .Select(g => new PopularCourseDto { CourseName = g.Key, Count = g.Count() }).ToList();

        var result = new AdminDashboardDto
        {
            TotalStudents = allUsers.Count(u => u.Role == UserRole.Student && u.Status == UserStatus.Active),
            TotalCounselors = allUsers.Count(u => u.Role == UserRole.Counselor && u.Status == UserStatus.Active),
            PendingApprovals = allUsers.Count(u => u.Status == UserStatus.Pending),
            TotalCourses = (await courseRepo.GetAllAsync()).Count(),
            TotalQuizzesTaken = allResults.Count,
            PopularCourses = popularCourses,
            RecentActivities = recentLogs.Select(l => new RecentActivityDto { Action = l.Action, Details = l.Details, CreatedAt = l.CreatedAt }).ToList()
        };

        cache.Set(AdminDashboardCacheKey, result, TimeSpan.FromMinutes(5));
        logger.LogInformation("Admin dashboard loaded from DB and cached for 5 minutes");
        return result;
    }

    private IEnumerable<string> ParseCourseNames(int resultId, string resultData)
    {
        try
        {
            using var doc = JsonDocument.Parse(resultData);
            return doc.RootElement.GetProperty("recommendations")
                .EnumerateArray()
                .Select(x => x.GetProperty("CourseName").GetString() ?? "")
                .ToList();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to parse quiz result {ResultId} for dashboard aggregation", resultId);
            return Array.Empty<string>();
        }
    }
}
