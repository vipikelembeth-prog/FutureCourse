namespace FutureCourse.Core.DTOs.Quiz;

public class AiQuestionDto
{
    public string QuestionText { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int OrderNumber { get; set; }
    public List<AiAnswerOptionDto> AnswerOptions { get; set; } = [];
}

public class AiAnswerOptionDto
{
    public string OptionText { get; set; } = string.Empty;
    public int Score { get; set; }
}
