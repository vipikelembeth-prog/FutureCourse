using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Infrastructure.Repositories;

public class QuizRepository(AppDbContext db, ILogger<QuizRepository> logger) : IQuizRepository
{
    public async Task<IEnumerable<QuizQuestion>> GetAllQuestionsAsync(string level) =>
        await db.QuizQuestions.Include(q => q.AnswerOptions)
            .OrderBy(q => q.OrderNumber).ToListAsync();

    public async Task<QuizAnswerOption?> GetOptionByIdAsync(int id) =>
        await db.QuizAnswerOptions.Include(o => o.Question).FirstOrDefaultAsync(o => o.Id == id);

    public async Task<QuizResult> SaveResultAsync(QuizResult result)
    {
        var existing = await db.QuizResults.Where(r => r.StudentId == result.StudentId).ToListAsync();
        foreach (var r in existing)
        {
            r.IsDeleted = true;
        }

        db.QuizResults.Add(result);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error saving quiz result for student {StudentId}", result.StudentId);
            throw;
        }
        return result;
    }

    public async Task<IEnumerable<QuizResult>> GetResultsByStudentAsync(int studentId) =>
        await db.QuizResults.Where(r => r.StudentId == studentId).OrderByDescending(r => r.TakenAt).ToListAsync();

    public async Task<QuizResult?> GetResultByIdAsync(int id) =>
        await db.QuizResults.Include(r => r.Student).FirstOrDefaultAsync(r => r.Id == id);

    public async Task<IEnumerable<QuizResult>> GetAllResultsAsync() =>
        await db.QuizResults.Include(r => r.Student).OrderByDescending(r => r.TakenAt).ToListAsync();

    public async Task ReplaceQuestionsAsync(List<QuizQuestion> newQuestions, string level)
    {
        var existing = await db.QuizQuestions.IgnoreQueryFilters()
            .Where(q => !q.IsDeleted).ToListAsync(); // delete ALL active questions regardless of level
        foreach (var q in existing)
        {
            q.IsDeleted = true;
        }

        db.QuizQuestions.AddRange(newQuestions);
        await db.SaveChangesAsync();
    }
}
