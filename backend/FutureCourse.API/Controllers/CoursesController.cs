using FutureCourse.Application.Services;
using FutureCourse.Core.DTOs.Course;
using FutureCourse.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CoursesController(CourseService courseService, IAiRecommendationService aiService, ILogger<CoursesController> logger) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await courseService.GetAllAsync());

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string q)
    {
        if (string.IsNullOrWhiteSpace(q))
        {
            return Ok(Array.Empty<object>());
        }

        return Ok(await courseService.SearchAsync(q));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var course = await courseService.GetByIdAsync(id);
        return course is null ? NotFound() : Ok(course);
    }

    [HttpGet("ai-popular")]
    public async Task<IActionResult> GetAiPopular()
    {
        var allCourses = await courseService.GetAllAsync();
        var names = allCourses.Select(c => c.Name).ToList();
        var suggestions = await aiService.GetPopularCoursesAsync(names);
        return Ok(suggestions);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(CreateCourseDto dto)
    {
        logger.LogInformation("Admin {AdminId} creating course {CourseName}", UserId, dto.Name);
        return Ok(await courseService.CreateAsync(dto, UserId));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        logger.LogInformation("Admin {AdminId} deleting course {CourseId}", UserId, id);
        var (success, message) = await courseService.DeleteAsync(id, UserId);
        return success ? Ok(new { message }) : NotFound(new { message });
    }
}
