namespace FutureCourse.Core.DTOs.Roadmap;

public class RoadmapDto
{
    public string CareerGoal { get; set; } = string.Empty;
    public string TopCategory { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public List<RoadmapPhaseDto> Phases { get; set; } = [];
    public List<JobSuggestionDto> Jobs { get; set; } = [];
}

public class RoadmapPhaseDto
{
    public int Order { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public List<string> Steps { get; set; } = [];
    public List<string> Exams { get; set; } = [];
    public List<string> Skills { get; set; } = [];
}

public class JobSuggestionDto
{
    public string Title { get; set; } = string.Empty;
    public string Level { get; set; } = string.Empty;
    public string SalaryRange { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string> Companies { get; set; } = [];
    public List<string> Skills { get; set; } = [];
}
