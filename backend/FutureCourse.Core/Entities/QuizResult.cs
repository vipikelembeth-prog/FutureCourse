namespace FutureCourse.Core.Entities;

public class QuizResult
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public string ResultData { get; set; } = string.Empty; // JSON: category scores + course recommendations
    public DateTime TakenAt { get; set; } = DateTime.UtcNow;
    public bool IsDeleted { get; set; } = false;

    public User Student { get; set; } = null!;
}
