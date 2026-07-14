namespace FutureCourse.Core.DTOs.Quiz;

public class QuizQuestionDto
{
    public int Id { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int OrderNumber { get; set; }
    public string QuestionType { get; set; } = "Interest";
    public List<AnswerOptionDto> Options { get; set; } = new();
}

public class AnswerOptionDto
{
    public int Id { get; set; }
    public string OptionText { get; set; } = string.Empty;
}
