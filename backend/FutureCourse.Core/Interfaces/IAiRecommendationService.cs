using FutureCourse.Core.DTOs.Course;
using FutureCourse.Core.DTOs.Quiz;

namespace FutureCourse.Core.Interfaces;

public interface IAiRecommendationService
{
    Task<string> GetAiInsightAsync(List<CategoryScoreDto> scores, List<CourseRecommendationDto> recommendations);
    Task<List<AiPopularCourseDto>> GetPopularCoursesAsync(List<string> existingCourseNames);
}
