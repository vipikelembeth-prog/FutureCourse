using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Infrastructure.Services;

public class EmbeddingService(
    IConfiguration configuration,
    ILogger<EmbeddingService> logger) : IEmbeddingService
{
    private static readonly HttpClient _http = new();
    private const string ApiUrl = "https://api.cohere.com/v2/embed";
    private const string Model = "embed-english-light-v3.0";

    public async Task<float[]> EmbedAsync(string text, string inputType = "search_document")
    {
        var results = await EmbedBatchAsync([text], inputType);
        return results[0];
    }

    public async Task<float[][]> EmbedBatchAsync(string[] texts, string inputType = "search_document")
    {
        var apiKey = configuration["Cohere:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException("Cohere API key not configured");
        }

        var requestBody = JsonSerializer.Serialize(new
        {
            model = Model,
            texts,
            input_type = inputType,
            embedding_types = new[] { "float" }
        });

        var request = new HttpRequestMessage(HttpMethod.Post, ApiUrl);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

        var response = await _http.SendAsync(request);
        response.EnsureSuccessStatusCode();

        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var floatArrays = doc.RootElement
            .GetProperty("embeddings")
            .GetProperty("float");

        var result = new float[texts.Length][];
        for (int i = 0; i < texts.Length; i++)
        {
            result[i] = floatArrays[i].EnumerateArray().Select(e => e.GetSingle()).ToArray();
        }

        logger.LogInformation("Generated embeddings for {Count} texts via Cohere", texts.Length);
        return result;
    }
}
