using FutureCourse.Core.DTOs.Chat;

namespace FutureCourse.Core.Interfaces;

public interface IChatService
{
    Task<string> ChatAsync(string userMessage, List<ChatMessageDto> history, string studentContext);
}
