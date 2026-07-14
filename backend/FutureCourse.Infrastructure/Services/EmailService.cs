using FutureCourse.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace FutureCourse.Infrastructure.Services;

public class EmailService(IConfiguration config, ILogger<EmailService> logger) : IEmailService
{
    private static readonly HttpClient _http = new();

    private string ApiKey => config["Smtp:Password"] ?? "";
    private string FromEmail => config["Smtp:FromEmail"] ?? "onboarding@resend.dev";
    private string FromName => config["Smtp:FromName"] ?? "Edu-Carrier";

    private async Task SendAsync(string toEmail, string subject, string html)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", ApiKey);

        var body = JsonSerializer.Serialize(new
        {
            from = $"{FromName} <{FromEmail}>",
            to = new[] { toEmail },
            subject,
            html
        });

        request.Content = new StringContent(body, Encoding.UTF8, "application/json");

        var response = await _http.SendAsync(request);
        var responseBody = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            logger.LogError("Resend API error {StatusCode}: {Body}", response.StatusCode, responseBody);
            throw new Exception($"Resend API returned {(int)response.StatusCode}: {responseBody}");
        }

        logger.LogInformation("Email '{Subject}' sent to {Email}", subject, toEmail);
    }

    private static string Layout(string bodyHtml) => $"""
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:0;background:#ffffff;">
          <div style="background:linear-gradient(135deg,#1e3a8a,#1e1b4b);padding:28px 32px;border-radius:12px 12px 0 0;">
            <h2 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.5px;">Edu-Carrier</h2>
            <p style="margin:4px 0 0;color:#93c5fd;font-size:13px;">Career guidance for the next generation</p>
          </div>
          <div style="padding:32px;background:#ffffff;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
            {bodyHtml}
            <hr style="border:none;border-top:1px solid #f3f4f6;margin:28px 0 16px;" />
            <p style="color:#9ca3af;font-size:12px;margin:0;">© 2026 Edu-Carrier · You're receiving this because you have an account on Edu-Carrier.</p>
          </div>
        </div>
        """;

    private static string PrimaryButton(string href, string label) => $"""
        <table cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
          <tr>
            <td align="center" bgcolor="#2563eb" style="border-radius:8px;">
              <a href="{href}" target="_blank"
                 style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:bold;
                        color:#ffffff;text-decoration:none;border-radius:8px;background:#2563eb;">
                {label}
              </a>
            </td>
          </tr>
        </table>
        """;

    // ── Password Reset ────────────────────────────────────────────────────────
    public async Task SendPasswordResetEmailAsync(string toEmail, string toName, string resetLink)
    {
        var html = Layout($"""
            <p style="color:#374151;margin:0 0 8px;">Hi {toName},</p>
            <p style="color:#374151;">Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
            {PrimaryButton(resetLink, "Reset Password")}
            <p style="color:#374151;font-size:13px;">Or copy this link into your browser:</p>
            <p style="color:#2563eb;font-size:12px;word-break:break-all;">{resetLink}</p>
            <p style="color:#6b7280;font-size:13px;margin-top:16px;">If you didn't request this, you can safely ignore this email.</p>
            """);

        try { await SendAsync(toEmail, "Reset Your Edu-Carrier Password", html); }
        catch (Exception ex) { logger.LogError(ex, "Failed to send password reset email to {Email}", toEmail); throw; }
    }

    // ── Account Approved ──────────────────────────────────────────────────────
    public async Task SendAccountApprovedAsync(string toEmail, string toName)
    {
        var html = Layout($"""
            <p style="color:#374151;margin:0 0 8px;">Hi {toName},</p>
            <h3 style="color:#166534;margin:0 0 12px;">🎉 Your account has been approved!</h3>
            <p style="color:#374151;">Your Edu-Carrier account is now active. You can sign in and start your career journey.</p>
            {PrimaryButton("https://futurecourse-ui.onrender.com/login", "Sign In Now")}
            <p style="color:#374151;">Here's what you can do next:</p>
            <ul style="color:#4b5563;font-size:14px;line-height:1.8;">
              <li>Take the career interest quiz (15 questions)</li>
              <li>Get personalised course recommendations</li>
              <li>Chat with your assigned counselor</li>
            </ul>
            """);

        try { await SendAsync(toEmail, "✅ Your Edu-Carrier Account is Approved!", html); }
        catch (Exception ex) { logger.LogWarning(ex, "Failed to send account approved email to {Email}", toEmail); }
    }

    // ── Counselor Assigned ────────────────────────────────────────────────────
    public async Task SendCounselorAssignedAsync(string toEmail, string toName, string counselorName)
    {
        var html = Layout($"""
            <p style="color:#374151;margin:0 0 8px;">Hi {toName},</p>
            <h3 style="color:#1e40af;margin:0 0 12px;">👨‍💼 A counselor has been assigned to you!</h3>
            <p style="color:#374151;"><strong>{counselorName}</strong> is now your personal career counselor on Edu-Carrier.</p>
            <p style="color:#374151;">They can:</p>
            <ul style="color:#4b5563;font-size:14px;line-height:1.8;">
              <li>Review your quiz results and interest profile</li>
              <li>Share personalised career advice</li>
              <li>Guide you on course and college selection</li>
            </ul>
            {PrimaryButton("https://futurecourse-ui.onrender.com/student", "View My Dashboard")}
            """);

        try { await SendAsync(toEmail, $"👨‍💼 Meet your counselor — {counselorName}", html); }
        catch (Exception ex) { logger.LogWarning(ex, "Failed to send counselor assigned email to {Email}", toEmail); }
    }

    // ── Quiz Results Ready ────────────────────────────────────────────────────
    public async Task SendQuizResultsReadyAsync(string toEmail, string toName, string topCourse)
    {
        var html = Layout($"""
            <p style="color:#374151;margin:0 0 8px;">Hi {toName},</p>
            <h3 style="color:#1e40af;margin:0 0 12px;">🎯 Your career quiz results are ready!</h3>
            <p style="color:#374151;">Based on your answers, your top career match is:</p>
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:16px;margin:16px 0;">
              <p style="margin:0;font-size:18px;font-weight:700;color:#1d4ed8;">{topCourse}</p>
            </div>
            <p style="color:#374151;">Sign in to see your full results, salary ranges, top colleges, and an AI career insight.</p>
            {PrimaryButton("https://futurecourse-ui.onrender.com/student/results", "View My Results")}
            """);

        try { await SendAsync(toEmail, "🎯 Your Career Quiz Results Are Ready!", html); }
        catch (Exception ex) { logger.LogWarning(ex, "Failed to send quiz results email to {Email}", toEmail); }
    }

    // ── Counselor Recommendation ──────────────────────────────────────────────
    public async Task SendCounselorRecommendationAsync(string toEmail, string toName, string counselorName)
    {
        var html = Layout($"""
            <p style="color:#374151;margin:0 0 8px;">Hi {toName},</p>
            <h3 style="color:#5b21b6;margin:0 0 12px;">💡 Your counselor has shared advice for you!</h3>
            <p style="color:#374151;"><strong>{counselorName}</strong> has posted a new recommendation on your profile.</p>
            <p style="color:#374151;">Log in to read their advice and take the next step in your career journey.</p>
            {PrimaryButton("https://futurecourse-ui.onrender.com/student", "Read Advice")}
            """);

        try { await SendAsync(toEmail, $"💡 New advice from your counselor {counselorName}", html); }
        catch (Exception ex) { logger.LogWarning(ex, "Failed to send counselor recommendation email to {Email}", toEmail); }
    }

    // ── New Student Registered (Admin) ────────────────────────────────────────
    public async Task SendNewStudentRegisteredAsync(string adminEmail, string studentName, string studentEmail)
    {
        var html = Layout($"""
            <p style="color:#374151;margin:0 0 8px;">Hi Admin,</p>
            <h3 style="color:#92400e;margin:0 0 12px;">⏳ A new student is waiting for approval</h3>
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:16px;margin:16px 0;">
              <p style="margin:0 0 4px;font-size:15px;font-weight:700;color:#374151;">{studentName}</p>
              <p style="margin:0;font-size:13px;color:#6b7280;">{studentEmail}</p>
            </div>
            <p style="color:#374151;">Log in to the admin panel to approve or reject this account.</p>
            {PrimaryButton("https://futurecourse-ui.onrender.com/admin/users", "Review Account")}
            """);

        try { await SendAsync(adminEmail, $"⏳ New student waiting for approval — {studentName}", html); }
        catch (Exception ex) { logger.LogWarning(ex, "Failed to send new student notification to admin {Email}", adminEmail); }
    }

    // ── API Metrics Alert (Admin) ─────────────────────────────────────────────
    public async Task SendMetricsAlertAsync(string adminEmail, string title, string message)
    {
        var html = Layout($"""
            <p style="color:#374151;margin:0 0 8px;">Hi Admin,</p>
            <h3 style="color:#b91c1c;margin:0 0 12px;">🚨 {title}</h3>
            <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px;margin:16px 0;">
              <p style="margin:0;font-size:14px;color:#374151;">{message}</p>
            </div>
            <p style="color:#374151;">Check the live dashboard for details.</p>
            {PrimaryButton("https://futurecourse-ui.onrender.com/admin/monitor", "Open API Monitor")}
            """);

        try { await SendAsync(adminEmail, $"🚨 {title}", html); }
        catch (Exception ex) { logger.LogWarning(ex, "Failed to send metrics alert email to admin {Email}", adminEmail); }
    }
}
