namespace FutureCourse.Core.Interfaces;

public interface ITelegramService
{
    Task HandleUpdateAsync(string updateJson);
}
