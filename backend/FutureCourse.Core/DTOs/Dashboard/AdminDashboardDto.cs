namespace FutureCourse.Core.DTOs.Dashboard;

public class AdminDashboardDto
{
    public int TotalStudents { get; set; }
    public int TotalCounselors { get; set; }
    public int PendingApprovals { get; set; }
    public int TotalCourses { get; set; }
    public int TotalQuizzesTaken { get; set; }
    public List<PopularCourseDto> PopularCourses { get; set; } = new();
    public List<RecentActivityDto> RecentActivities { get; set; } = new();
}

public class PopularCourseDto
{
    public string CourseName { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class RecentActivityDto
{
    public string Action { get; set; } = string.Empty;
    public string Details { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
