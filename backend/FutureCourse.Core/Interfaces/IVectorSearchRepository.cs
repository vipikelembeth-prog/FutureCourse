namespace FutureCourse.Core.Interfaces;

public record CourseMatch(string Name, string Description, string Category, string SalaryRange);

public record CourseEmbedTarget(int Id, string Name, string Description, string Category, string Stream, string SalaryRange);

public interface IVectorSearchRepository
{
    Task<List<CourseMatch>> SearchSimilarAsync(float[] queryEmbedding, int topK = 3);
    Task<List<CourseEmbedTarget>> GetCoursesWithoutEmbeddingsAsync();
    Task UpdateEmbeddingAsync(int courseId, float[] embedding);
}
