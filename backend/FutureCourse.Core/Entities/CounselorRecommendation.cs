namespace FutureCourse.Core.Entities;

public class CounselorRecommendation
{
    public int Id { get; set; }
    public int CounselorId { get; set; }
    public int StudentId { get; set; }
    public string Recommendation { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public bool IsDeleted { get; set; } = false;

    public User Counselor { get; set; } = null!;
    public User Student { get; set; } = null!;
}
