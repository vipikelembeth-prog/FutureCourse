namespace FutureCourse.Core.DTOs.Quiz;

public class QuizResultDto
{
    public int Id { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public DateTime TakenAt { get; set; }
    public List<CategoryScoreDto> CategoryScores { get; set; } = new();
    public List<CourseRecommendationDto> Recommendations { get; set; } = new();
    public AiCourseInsightDto? AiInsight { get; set; }
    public AptitudeScoreDto? AptitudeScore { get; set; }
    public List<ConstraintAnswerDto> Constraints { get; set; } = new();
    public List<string> ConstraintNotes { get; set; } = new();
}

public class AptitudeScoreDto
{
    public int Correct { get; set; }
    public int Total { get; set; }
    public int Percent { get; set; }
}

public class ConstraintAnswerDto
{
    public string Key { get; set; } = string.Empty;
    public string Question { get; set; } = string.Empty;
    public string Answer { get; set; } = string.Empty;
}

public class CategoryScoreDto
{
    public string Category { get; set; } = string.Empty;
    public int Score { get; set; }
    public int MaxScore { get; set; }
    public int MatchPercent { get; set; }
}

public class CourseRecommendationDto
{
    public int? CourseId { get; set; }
    public string CourseName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int MatchPercent { get; set; }
    public string SalaryRange { get; set; } = string.Empty;
    public List<string> TopColleges { get; set; } = new();
}

public class AiCourseInsightDto
{
    public string Insight { get; set; } = string.Empty;
    public List<AiCourseRecommendationDto> AiRecommendations { get; set; } = new();
}

public class AiCourseRecommendationDto
{
    public string CourseName { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public string CareerPaths { get; set; } = string.Empty;
}
