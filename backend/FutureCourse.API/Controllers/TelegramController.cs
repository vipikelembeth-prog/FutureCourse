using FutureCourse.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TelegramController(ITelegramService telegramService, IConfiguration configuration) : ControllerBase
{
    // Intentionally public: Telegram's servers call this, not our frontend.
    // Protected by the secret token we register with setWebhook — Telegram
    // echoes it back in this header on every delivery.
    [HttpPost("webhook")]
    [AllowAnonymous]
    public async Task<IActionResult> Webhook()
    {
        var expected = configuration["Telegram:WebhookSecret"];
        var received = Request.Headers["X-Telegram-Bot-Api-Secret-Token"].ToString();
        if (string.IsNullOrWhiteSpace(expected) || received != expected)
        {
            return Unauthorized();
        }

        using var reader = new StreamReader(Request.Body);
        var updateJson = await reader.ReadToEndAsync();

        await telegramService.HandleUpdateAsync(updateJson);

        // Always 200 — otherwise Telegram keeps retrying the same update
        return Ok();
    }
}
