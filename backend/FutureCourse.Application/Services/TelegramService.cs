using System.Collections.Concurrent;
using System.Text;
using System.Text.Json;
using FutureCourse.Core.DTOs.Chat;
using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Application.Services;

public class TelegramService(
    IConfiguration configuration,
    ILogger<TelegramService> logger,
    IChatService chatService) : ITelegramService
{
    private static readonly HttpClient _http = new();

    // Per-chat conversation memory, in-process only — resets on restart, same
    // trade-off as the metrics store. Good enough for short advisory chats.
    private static readonly ConcurrentDictionary<long, List<ChatMessageDto>> _histories = new();
    private const int MaxHistoryMessages = 10;

    public async Task HandleUpdateAsync(string updateJson)
    {
        var parsed = ParseUpdate(updateJson);
        if (parsed is null)
        {
            return;
        }

        var (chatId, text, firstName) = parsed.Value;

        if (text.StartsWith("/start", StringComparison.Ordinal))
        {
            _histories.TryRemove(chatId, out _);
            await SendMessageAsync(chatId,
                $"Hi {firstName}! 👋 I'm Edu, the Edu-Carrier career advisor.\n" +
                "Ask me anything about courses, entrance exams, colleges, or career paths in India.");
            return;
        }

        var history = _histories.GetOrAdd(chatId, _ => []);
        List<ChatMessageDto> historySnapshot;
        lock (history)
        {
            historySnapshot = [.. history];
        }

        var studentContext =
            $"Student name: {firstName}. Chatting via Telegram — keep replies short and in plain text (no markdown).";
        var reply = await chatService.ChatAsync(text, historySnapshot, studentContext);

        lock (history)
        {
            history.Add(new ChatMessageDto { Role = "user", Content = text });
            history.Add(new ChatMessageDto { Role = "assistant", Content = reply });
            if (history.Count > MaxHistoryMessages)
            {
                history.RemoveRange(0, history.Count - MaxHistoryMessages);
            }
        }

        await SendMessageAsync(chatId, reply);
    }

    /// <summary>
    /// Extracts (chatId, text, firstName) from a Telegram Update payload.
    /// Returns null for anything the bot should ignore: non-message updates,
    /// messages without text (photos, stickers), or malformed JSON.
    /// </summary>
    internal static (long ChatId, string Text, string FirstName)? ParseUpdate(string updateJson)
    {
        try
        {
            using var doc = JsonDocument.Parse(updateJson);
            if (!doc.RootElement.TryGetProperty("message", out var message))
            {
                return null;
            }

            if (!message.TryGetProperty("text", out var textEl))
            {
                return null;
            }

            var text = textEl.GetString();
            if (string.IsNullOrWhiteSpace(text))
            {
                return null;
            }

            var chatId = message.GetProperty("chat").GetProperty("id").GetInt64();
            var firstName = message.TryGetProperty("from", out var from) &&
                            from.TryGetProperty("first_name", out var nameEl)
                ? nameEl.GetString() ?? "there"
                : "there";

            return (chatId, text.Trim(), firstName);
        }
        catch (Exception)
        {
            return null;
        }
    }

    private async Task SendMessageAsync(long chatId, string text)
    {
        var token = configuration["Telegram:BotToken"];
        if (string.IsNullOrWhiteSpace(token))
        {
            logger.LogWarning("Telegram bot token not configured — dropping reply to chat {ChatId}", chatId);
            return;
        }

        try
        {
            var body = JsonSerializer.Serialize(new { chat_id = chatId, text });
            var response = await _http.PostAsync(
                $"https://api.telegram.org/bot{token}/sendMessage",
                new StringContent(body, Encoding.UTF8, "application/json"));

            if (!response.IsSuccessStatusCode)
            {
                logger.LogError("Telegram sendMessage failed with status {Status}", response.StatusCode);
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Telegram sendMessage failed for chat {ChatId}", chatId);
        }
    }
}
