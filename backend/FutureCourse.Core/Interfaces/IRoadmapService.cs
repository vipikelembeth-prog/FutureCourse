using FutureCourse.Core.DTOs.Roadmap;
using FutureCourse.Core.DTOs.Quiz;

namespace FutureCourse.Core.Interfaces;

public interface IRoadmapService
{
    Task<RoadmapDto?> GenerateRoadmapAsync(List<CategoryScoreDto> scores, List<CourseRecommendationDto> recommendations);
}
