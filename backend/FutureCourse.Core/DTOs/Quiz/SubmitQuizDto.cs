using System.ComponentModel.DataAnnotations;

namespace FutureCourse.Core.DTOs.Quiz;

public class SubmitQuizDto
{
    [Required] public List<QuizAnswerDto> Answers { get; set; } = new();
}

public class QuizAnswerDto
{
    public int QuestionId { get; set; }
    public int SelectedOptionId { get; set; }
}
