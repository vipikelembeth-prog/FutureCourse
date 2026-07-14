using FutureCourse.Application.Services;

namespace FutureCourse.Tests;

public class TelegramServiceParseUpdateTests
{
    [Fact]
    public void ValidTextMessage_ReturnsChatIdTextAndName()
    {
        var json = """
            {
              "update_id": 1,
              "message": {
                "message_id": 10,
                "from": { "id": 42, "first_name": "Vipin" },
                "chat": { "id": 987654321, "type": "private" },
                "text": "  What courses suit biology?  "
              }
            }
            """;

        var result = TelegramService.ParseUpdate(json);

        Assert.NotNull(result);
        Assert.Equal(987654321, result.Value.ChatId);
        Assert.Equal("What courses suit biology?", result.Value.Text);
        Assert.Equal("Vipin", result.Value.FirstName);
    }

    [Fact]
    public void MessageWithoutText_ReturnsNull()
    {
        // e.g. a photo or sticker — the bot should ignore it
        var json = """
            {
              "update_id": 2,
              "message": {
                "message_id": 11,
                "chat": { "id": 1, "type": "private" },
                "photo": []
              }
            }
            """;

        Assert.Null(TelegramService.ParseUpdate(json));
    }

    [Fact]
    public void UpdateWithoutMessage_ReturnsNull()
    {
        // e.g. edited_message or callback_query updates
        var json = """{ "update_id": 3, "edited_message": { "text": "hi" } }""";

        Assert.Null(TelegramService.ParseUpdate(json));
    }

    [Fact]
    public void MissingFirstName_FallsBackToThere()
    {
        var json = """
            {
              "update_id": 4,
              "message": {
                "chat": { "id": 5, "type": "private" },
                "text": "hello"
              }
            }
            """;

        var result = TelegramService.ParseUpdate(json);

        Assert.NotNull(result);
        Assert.Equal("there", result.Value.FirstName);
    }

    [Theory]
    [InlineData("not json at all")]
    [InlineData("")]
    [InlineData("{\"message\": {\"chat\": {}, \"text\": \"no chat id\"}}")]
    public void MalformedPayload_ReturnsNull(string json)
    {
        Assert.Null(TelegramService.ParseUpdate(json));
    }
}
