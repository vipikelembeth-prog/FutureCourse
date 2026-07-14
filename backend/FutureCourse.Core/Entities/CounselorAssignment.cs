namespace FutureCourse.Core.Entities;

public class CounselorAssignment
{
    public int Id { get; set; }
    public int CounselorId { get; set; }
    public int StudentId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsDeleted { get; set; } = false;

    public User Counselor { get; set; } = null!;
    public User Student { get; set; } = null!;
    public ICollection<CounselorRecommendation> Recommendations { get; set; } = new List<CounselorRecommendation>();
}
