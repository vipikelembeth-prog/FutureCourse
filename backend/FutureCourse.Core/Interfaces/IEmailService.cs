namespace FutureCourse.Core.Interfaces;

public interface IEmailService
{
    Task SendPasswordResetEmailAsync(string toEmail, string toName, string resetLink);
    Task SendAccountApprovedAsync(string toEmail, string toName);
    Task SendCounselorAssignedAsync(string toEmail, string toName, string counselorName);
    Task SendQuizResultsReadyAsync(string toEmail, string toName, string topCourse);
    Task SendCounselorRecommendationAsync(string toEmail, string toName, string counselorName);
    Task SendNewStudentRegisteredAsync(string adminEmail, string studentName, string studentEmail);
    Task SendMetricsAlertAsync(string adminEmail, string title, string message);
}
