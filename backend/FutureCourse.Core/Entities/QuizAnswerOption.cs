namespace FutureCourse.Core.Entities;

public class QuizAnswerOption
{
    public int Id { get; set; }
    public int QuestionId { get; set; }
    public string OptionText { get; set; } = string.Empty;
    public int Score { get; set; } // 0, 1, or 3

    public QuizQuestion Question { get; set; } = null!;
}
