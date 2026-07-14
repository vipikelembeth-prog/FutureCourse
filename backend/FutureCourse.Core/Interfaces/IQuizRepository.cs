using FutureCourse.Core.Entities;

namespace FutureCourse.Core.Interfaces;

public interface IQuizRepository
{
    Task<IEnumerable<QuizQuestion>> GetAllQuestionsAsync(string level);
    Task<QuizAnswerOption?> GetOptionByIdAsync(int id);
    Task<QuizResult> SaveResultAsync(QuizResult result);
    Task<IEnumerable<QuizResult>> GetResultsByStudentAsync(int studentId);
    Task<QuizResult?> GetResultByIdAsync(int id);
    Task<IEnumerable<QuizResult>> GetAllResultsAsync();
    Task ReplaceQuestionsAsync(List<QuizQuestion> newQuestions, string level);
}
