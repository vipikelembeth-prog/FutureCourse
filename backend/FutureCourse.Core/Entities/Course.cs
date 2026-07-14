using FutureCourse.Core.Enums;

namespace FutureCourse.Core.Entities;

public class Course
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public CourseCategory Category { get; set; }
    public string Stream { get; set; } = string.Empty;
    public string SalaryRange { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public bool IsDeleted { get; set; } = false;

    public ICollection<CollegeSuggestion> CollegeSuggestions { get; set; } = new List<CollegeSuggestion>();
}
