namespace FutureCourse.Core.Interfaces;

public interface IEmbeddingService
{
    Task<float[]> EmbedAsync(string text, string inputType = "search_document");
    Task<float[][]> EmbedBatchAsync(string[] texts, string inputType = "search_document");
}
