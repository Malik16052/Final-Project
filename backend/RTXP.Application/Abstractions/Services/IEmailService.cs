namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// Email göndərmə servisi
/// </summary>
public interface IEmailService
{
    /// <summary>
    /// Sadə email göndərmək
    /// </summary>
    Task SendEmailAsync(string to, string subject, string body, bool isHtml = true, CancellationToken ct = default);

    /// <summary>
    /// Bir neçə ünvana email göndərmək
    /// </summary>
    Task SendEmailAsync(List<string> recipients, string subject, string body, bool isHtml = true, CancellationToken ct = default);

    /// <summary>
    /// Welcome email (istifadəçi qeydiyyatdan keçəndə)
    /// </summary>
    Task SendWelcomeEmailAsync(string toEmail, string userName, CancellationToken ct = default);

    /// <summary>
    /// Password reset email
    /// </summary>
    Task SendPasswordResetEmailAsync(string toEmail, string resetLink, CancellationToken ct = default);

    /// <summary>
    /// Müəllif müraciətinin qəbul edildiyini bildirən email
    /// </summary>
    Task SendAuthorRequestSubmittedAsync(string toEmail, string userName, CancellationToken ct = default);

    /// <summary>
    /// Müəllif müraciətinin təsdiqləndiyi email
    /// </summary>
    Task SendAuthorRequestApprovedAsync(string toEmail, string userName, CancellationToken ct = default);

    /// <summary>
    /// Müəllif müraciətinin rədd edildiyini bildirən email
    /// </summary>
    Task SendAuthorRequestRejectedAsync(string toEmail, string userName, string reason, CancellationToken ct = default);

    /// <summary>
    /// Admin-lərə yeni müraciət haqqında bildiriş
    /// </summary>
    Task SendNewAuthorRequestNotificationAsync(List<string> adminEmails, string applicantName, CancellationToken ct = default);

    /// <summary>
    /// Admin-lərə yeni şərh bildirişi
    /// </summary>
    Task SendNewCommentNotificationAsync(List<string> adminEmails, string contentTitle, string commentText, CancellationToken ct = default);
}

