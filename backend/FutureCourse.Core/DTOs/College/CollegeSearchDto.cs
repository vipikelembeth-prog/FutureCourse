namespace FutureCourse.Core.DTOs.College;

public class CollegeSearchRequestDto
{
    public string? Course { get; set; }
    public string? State { get; set; }
    public string? Exam { get; set; }
    public string? Type { get; set; }
    public string? Query { get; set; }
}

public class CollegeDto
{
    public string Name { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string CourseCategory { get; set; } = string.Empty;
    public string FeesPerYear { get; set; } = string.Empty;
    public string EntranceExam { get; set; } = string.Empty;
    public string CollegeType { get; set; } = string.Empty;
    public int NirfRank { get; set; }
    public string Website { get; set; } = string.Empty;
    public string Highlights { get; set; } = string.Empty;
}
