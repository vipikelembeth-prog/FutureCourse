using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Infrastructure.Repositories;

public class CourseRepository(AppDbContext db, ILogger<CourseRepository> logger) : ICourseRepository
{
    public async Task<IEnumerable<Course>> GetAllAsync() =>
        await db.Courses.Include(c => c.CollegeSuggestions).OrderBy(c => c.Name).ToListAsync();

    public async Task<IEnumerable<Course>> SearchAsync(string query)
    {
        var q = query.Trim();
        if (string.IsNullOrWhiteSpace(q))
        {
            return await GetAllAsync();
        }

        return await db.Courses
            .Include(c => c.CollegeSuggestions)
            .Where(c =>
                EF.Functions.ILike(c.Name, $"%{q}%") ||
                EF.Functions.ILike(c.Description, $"%{q}%") ||
                EF.Functions.ILike(c.Stream, $"%{q}%") ||
                EF.Functions.ToTsVector("english", c.Name + " " + c.Description + " " + c.Stream)
                    .Matches(EF.Functions.PlainToTsQuery("english", q)) ||
                c.CollegeSuggestions.Any(cs =>
                    EF.Functions.ILike(cs.Name, $"%{q}%") ||
                    EF.Functions.ILike(cs.Location, $"%{q}%")))
            .OrderBy(c => c.Name)
            .ToListAsync();
    }

    public async Task<Course?> GetByIdAsync(int id) =>
        await db.Courses.Include(c => c.CollegeSuggestions).FirstOrDefaultAsync(c => c.Id == id);

    public async Task<Course> CreateAsync(Course course)
    {
        db.Courses.Add(course);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error creating course {CourseName}", course.Name);
            throw;
        }
        return course;
    }

    public async Task<Course> UpdateAsync(Course course)
    {
        course.UpdatedAt = DateTime.UtcNow;
        db.Courses.Update(course);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error updating course {CourseId}", course.Id);
            throw;
        }
        return course;
    }

    public async Task<bool> SoftDeleteAsync(int id)
    {
        var course = await db.Courses.FindAsync(id);
        if (course is null)
        {
            return false;
        }

        course.IsDeleted = true;
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Database error soft-deleting course {CourseId}", id);
            throw;
        }
        return true;
    }
}
