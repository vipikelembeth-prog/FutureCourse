using FutureCourse.Core.DTOs.Course;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Application.Services;

public class CourseService(
    ICourseRepository courseRepo,
    IAuditRepository auditRepo,
    ILogger<CourseService> logger,
    IMemoryCache cache)
{
    private const string AllCoursesCacheKey = "courses:all";

    public async Task<IEnumerable<CourseDto>> GetAllAsync()
    {
        if (cache.TryGetValue(AllCoursesCacheKey, out IEnumerable<CourseDto>? cached))
        {
            return cached!;
        }

        var courses = (await courseRepo.GetAllAsync()).Select(MapToDto).ToList();
        cache.Set(AllCoursesCacheKey, courses, TimeSpan.FromHours(1));
        logger.LogInformation("Course list loaded from DB and cached for 1 hour");
        return courses;
    }

    public async Task<IEnumerable<CourseDto>> SearchAsync(string query) =>
        (await courseRepo.SearchAsync(query)).Select(MapToDto);

    public async Task<CourseDto?> GetByIdAsync(int id)
    {
        var course = await courseRepo.GetByIdAsync(id);
        return course is null ? null : MapToDto(course);
    }

    public async Task<CourseDto> CreateAsync(CreateCourseDto dto, int adminId)
    {
        var course = new Course
        {
            Name = dto.Name,
            Description = dto.Description,
            Category = dto.Category,
            Stream = dto.Stream,
            SalaryRange = dto.SalaryRange,
            CollegeSuggestions = dto.Colleges.Select(c => new CollegeSuggestion
            { Name = c.Name, Location = c.Location, Ranking = c.Ranking }).ToList()
        };
        await courseRepo.CreateAsync(course);
        await auditRepo.LogAsync(new AuditLog { UserId = adminId, Action = "Create", EntityName = "Course", EntityId = course.Id.ToString(), Details = $"Created course: {course.Name}" });
        cache.Remove(AllCoursesCacheKey);
        logger.LogInformation("Admin {AdminId} created course {CourseName} (Id: {CourseId})", adminId, course.Name, course.Id);
        return MapToDto(course);
    }

    public async Task<(bool success, string message)> DeleteAsync(int id, int adminId)
    {
        var result = await courseRepo.SoftDeleteAsync(id);
        if (!result)
        {
            logger.LogWarning("Admin {AdminId} tried to delete non-existent course {CourseId}", adminId, id);
            return (false, "Course not found.");
        }
        await auditRepo.LogAsync(new AuditLog { UserId = adminId, Action = "Delete", EntityName = "Course", EntityId = id.ToString(), Details = "Course deleted" });
        cache.Remove(AllCoursesCacheKey);
        logger.LogInformation("Admin {AdminId} deleted course {CourseId}", adminId, id);
        return (true, "Course deleted.");
    }

    private static CourseDto MapToDto(Course c) => new()
    {
        Id = c.Id,
        Name = c.Name,
        Description = c.Description,
        Category = c.Category.ToString(),
        Stream = c.Stream,
        SalaryRange = c.SalaryRange,
        Colleges = c.CollegeSuggestions.Where(cs => !cs.IsDeleted).Select(cs => new CollegeSuggestionDto
        { Id = cs.Id, Name = cs.Name, Location = cs.Location, Ranking = cs.Ranking }).ToList()
    };
}
