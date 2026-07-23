using FutureCourse.Core.DTOs.Chat;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Application.Services;

public class ChatService(
    IConfiguration configuration,
    ILogger<ChatService> logger,
    IEmbeddingService embeddingService,
    IVectorSearchRepository vectorRepo) : IChatService
{
    private static readonly HttpClient _http = new();

    public async Task<string> ChatAsync(string userMessage, List<ChatMessageDto> history, string studentContext)
    {
        var apiKey = configuration["Groq:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            logger.LogWarning("Groq API key not configured");
            return "I'm currently unavailable. Please contact your counselor directly.";
        }

        // RAG: embed the question and find matching courses from our DB
        var ragContext = await GetRagContextAsync(userMessage);

        try
        {
            var systemPrompt = BuildSystemPrompt(studentContext, ragContext);

            var messages = new List<object>
            {
                new { role = "system", content = systemPrompt }
            };

            foreach (var h in history.TakeLast(10))
            {
                messages.Add(new { role = h.Role, content = h.Content });
            }

            messages.Add(new { role = "user", content = userMessage });

            var requestBody = JsonSerializer.Serialize(new
            {
                model = "llama-3.1-8b-instant",
                messages,
                max_tokens = 400,
                temperature = 0.7
            });

            var request = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

            var response = await _http.SendAsync(request);
            response.EnsureSuccessStatusCode();

            using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            return doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? "Sorry, I couldn't process that.";
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Chat service failed");
            return "Something went wrong. Please try again.";
        }
    }

    private async Task<string?> GetRagContextAsync(string userMessage)
    {
        try
        {
            var embedding = await embeddingService.EmbedAsync(userMessage, "search_query");
            var matches = await vectorRepo.SearchSimilarAsync(embedding, topK: 3);

            if (matches.Count == 0)
            {
                return null;
            }

            var lines = matches.Select((m, i) =>
                $"{i + 1}. {m.Name}: {m.Description} | Salary: {m.SalaryRange}");

            return string.Join("\n", lines);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "RAG search failed, proceeding without course context");
            return null;
        }
    }

    private static string BuildSystemPrompt(string studentContext, string? ragContext)
    {
        var sb = new StringBuilder();
        sb.AppendLine("You are Edu, a friendly and knowledgeable career advisor for the Edu-Carrier platform.");
        sb.AppendLine("You help students in India make informed decisions about their education and career paths.");

        if (!string.IsNullOrEmpty(studentContext))
        {
            sb.AppendLine();
            sb.AppendLine("Student context:");
            sb.AppendLine(studentContext);
        }

        if (!string.IsNullOrEmpty(ragContext))
        {
            sb.AppendLine();
            sb.AppendLine("Courses from our platform relevant to this question:");
            sb.AppendLine(ragContext);
            sb.AppendLine("Prioritise recommending these specific courses in your answer.");
        }

        sb.AppendLine();
        sb.AppendLine("Guidelines:");
        sb.AppendLine("- Be friendly, encouraging, and concise (2-4 sentences per reply)");
        sb.AppendLine("- Focus on Indian education system, entrance exams (JEE, NEET, CLAT, etc.), and job market");
        sb.AppendLine("- Suggest specific courses, colleges, and career paths when relevant");
        sb.AppendLine("- If asked about quiz results or scores, refer to the student context above");
        sb.AppendLine("- Do not answer questions unrelated to education or careers");
        sb.AppendLine("- Always end with a helpful follow-up question or suggestion");

        return sb.ToString();
    }
}
