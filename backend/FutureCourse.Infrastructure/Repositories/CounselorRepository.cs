using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Infrastructure.Repositories;

public class CounselorRepository(AppDbContext db, ILogger<CounselorRepository> logger) : ICounselorRepository
{
    public async Task<IEnumerable<CounselorAssignment>> GetAssignmentsByCounselorAsync(int counselorId) =>
        await db.CounselorAssignments
            .Include(a => a.Student)
            .Where(a => a.CounselorId == counselorId)
            .GroupBy(a => a.StudentId)
            .Select(g => g.OrderBy(a => a.CreatedAt).First())
            .ToListAsync();

    public async Task<CounselorAssignment> AssignStudentAsync(CounselorAssignment assignment)
    {
        var exists = await db.CounselorAssignments
            .AnyAsync(a => a.CounselorId == assignment.CounselorId && a.StudentId == assignment.StudentId);

        if (exists)
        {
            return assignment;
        }

        db.CounselorAssignments.Add(assignment);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error assigning student {StudentId} to counselor {CounselorId}",
                assignment.StudentId, assignment.CounselorId);
            throw;
        }
        return assignment;
    }

    public async Task<(CounselorRecommendation Recommendation, bool IsNew)> AddRecommendationAsync(CounselorRecommendation recommendation)
    {
        var existing = await db.CounselorRecommendations
            .FirstOrDefaultAsync(r => r.CounselorId == recommendation.CounselorId && r.StudentId == recommendation.StudentId);

        if (existing != null)
        {
            existing.Recommendation = recommendation.Recommendation;
            existing.UpdatedAt = DateTime.UtcNow;
            try
            {
                await db.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
            {
                logger.LogError(ex, "Database error updating recommendation for student {StudentId}", recommendation.StudentId);
                throw;
            }
            return (existing, false);
        }

        db.CounselorRecommendations.Add(recommendation);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error adding recommendation for student {StudentId}", recommendation.StudentId);
            throw;
        }
        return (recommendation, true);
    }

    public async Task<IEnumerable<CounselorRecommendation>> GetRecommendationsForStudentAsync(int studentId) =>
        await db.CounselorRecommendations.Include(r => r.Counselor).Where(r => r.StudentId == studentId).OrderByDescending(r => r.CreatedAt).ToListAsync();
}
