using FutureCourse.Core.Enums;
using System.ComponentModel.DataAnnotations;

namespace FutureCourse.Core.DTOs.Course;

public class CreateCourseDto
{
    [Required] public string Name { get; set; } = string.Empty;
    [Required] public string Description { get; set; } = string.Empty;
    [Required] public CourseCategory Category { get; set; }
    [Required] public string Stream { get; set; } = string.Empty;
    public string SalaryRange { get; set; } = string.Empty;
    public List<CreateCollegeDto> Colleges { get; set; } = new();
}

public class CreateCollegeDto
{
    [Required] public string Name { get; set; } = string.Empty;
    [Required] public string Location { get; set; } = string.Empty;
    public int Ranking { get; set; }
}
