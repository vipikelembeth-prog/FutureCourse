namespace FutureCourse.Core.DTOs.Resume;

public class ResumeDto
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string CareerObjective { get; set; } = string.Empty;
    public string TopCareer { get; set; } = string.Empty;
    public List<ResumeCategoryDto> InterestProfile { get; set; } = [];
    public List<ResumeRecommendationDto> RecommendedCareers { get; set; } = [];
    public List<string> TargetExams { get; set; } = [];
    public List<string> SkillsToLearn { get; set; } = [];
}

public class ResumeCategoryDto
{
    public string Category { get; set; } = string.Empty;
    public int MatchPercent { get; set; }
}

public class ResumeRecommendationDto
{
    public string CourseName { get; set; } = string.Empty;
    public int MatchPercent { get; set; }
    public string SalaryRange { get; set; } = string.Empty;
}
