namespace FutureCourse.Core.DTOs.Course;

public class CourseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Stream { get; set; } = string.Empty;
    public string SalaryRange { get; set; } = string.Empty;
    public List<CollegeSuggestionDto> Colleges { get; set; } = new();
}

public class CollegeSuggestionDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public int Ranking { get; set; }
}

