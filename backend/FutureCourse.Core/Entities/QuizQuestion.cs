namespace FutureCourse.Core.Entities;

public class QuizQuestion
{
    public int Id { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty; // Math, Biology, Arts, Language, Business (Interest); constraint dimension key (Constraint); "Aptitude" (Aptitude)
    public int OrderNumber { get; set; }
    public bool IsDeleted { get; set; } = false;
    public string Level { get; set; } = "After12th";
    public string QuestionType { get; set; } = "Interest"; // Interest, Aptitude, Constraint

    public ICollection<QuizAnswerOption> AnswerOptions { get; set; } = new List<QuizAnswerOption>();
}
