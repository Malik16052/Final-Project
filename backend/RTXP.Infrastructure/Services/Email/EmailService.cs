using Microsoft.Extensions.Options;
using RTXP.Application.Abstractions.Services;
using RTXP.Infrastructure.Configuration;
using System.Net;
using System.Net.Mail;

namespace RTXP.Infrastructure.Services.Email;

/// <summary>
/// SMTP ilə email göndərmə servisi
/// </summary>
public class EmailService : IEmailService
{
    private readonly EmailSettings _settings;

    public EmailService(IOptions<EmailSettings> settings)
    {
        _settings = settings.Value;
    }

    public async Task SendEmailAsync(
        string to,
        string subject,
        string body,
        bool isHtml = true,
        CancellationToken ct = default)
    {
        await SendEmailAsync(new List<string> { to }, subject, body, isHtml, ct);
    }

    public async Task SendEmailAsync(
        List<string> recipients,
        string subject,
        string body,
        bool isHtml = true,
        CancellationToken ct = default)
    {
        try
        {
            using var smtpClient = new SmtpClient(_settings.SmtpHost, _settings.SmtpPort)
            {
                EnableSsl = _settings.EnableSsl,
                Credentials = new NetworkCredential(_settings.Username, _settings.Password)
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(_settings.FromEmail, _settings.FromName),
                Subject = subject,
                Body = body,
                IsBodyHtml = isHtml
            };

            foreach (var recipient in recipients)
            {
                mailMessage.To.Add(recipient);
            }

            await smtpClient.SendMailAsync(mailMessage, ct);
        }
        catch (Exception ex)
        {
            // Log error but do not throw — email failures should not break main operations
            Console.WriteLine($"Email send failed: {ex.Message}");
        }
    }

    public async Task SendWelcomeEmailAsync(string toEmail, string userName, CancellationToken ct = default)
    {
        var subject = "Xoş gəldiniz - RTXP Platform";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Xoş gəldiniz, {userName}!</h2>
                <p>RTXP platformasına qoşulduğunuz üçün təşəkkür edirik.</p>
                <p>İndi siz:</p>
                <ul>
                    <li>Məqalələr oxuya bilərsiniz</li>
                    <li>Xəbərləri izləyə bilərsiniz</li>
                    <li>Dərslərdə iştirak edə bilərsiniz</li>
                    <li>Şərh yaza bilərsiniz</li>
                </ul>
                <p>Uğurlar diləyirik!</p>
                <p><small>RTXP Team</small></p>
            </body>
            </html>";

        await SendEmailAsync(toEmail, subject, body, true, ct);
    }

    public async Task SendPasswordResetEmailAsync(string toEmail, string resetLink, CancellationToken ct = default)
    {
        var subject = "Şifrə yeniləmə - RTXP";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Şifrə yeniləmə tələbi</h2>
                <p>Şifrənizi yeniləmək üçün aşağıdakı linkə klikləyin:</p>
                <p><a href='{resetLink}' style='background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Şifrəni yenilə</a></p>
                <p><small>Bu link 1 saat ərzində etibarlıdır.</small></p>
                <p>Əgər siz bu tələbi göndərməmisinizsə, bu email-i nəzərə almayın.</p>
                <p><small>RTXP Team</small></p>
            </body>
            </html>";

        await SendEmailAsync(toEmail, subject, body, true, ct);
    }

    public async Task SendAuthorRequestSubmittedAsync(string toEmail, string userName, CancellationToken ct = default)
    {
        var subject = "Müəllif müraciəti qəbul edildi - RTXP";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Hörmətli {userName},</h2>
                <p>Müəllif olmaq üçün müraciətiniz uğurla qəbul edildi.</p>
                <p>Müraciətiniz indi yoxlanılır və qısa müddətdə sizə cavab veriləcək.</p>
                <p>Təşəkkürlər!</p>
                <p><small>RTXP Team</small></p>
            </body>
            </html>";

        await SendEmailAsync(toEmail, subject, body, true, ct);
    }

    public async Task SendAuthorRequestApprovedAsync(string toEmail, string userName, CancellationToken ct = default)
    {
        var subject = "🎉 Təbriklər! Müəllif müraciətiniz təsdiqləndi - RTXP";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Təbriklər, {userName}!</h2>
                <p>Müəllif olmaq üçün müraciətiniz təsdiqləndi! 🎉</p>
                <p>İndi siz RTXP platformasında məqalələr yaza bilərsiniz.</p>
                <p>Uğurlar diləyirik!</p>
                <p><small>RTXP Team</small></p>
            </body>
            </html>";

        await SendEmailAsync(toEmail, subject, body, true, ct);
    }

    public async Task SendAuthorRequestRejectedAsync(
        string toEmail,
        string userName,
        string reason,
        CancellationToken ct = default)
    {
        var subject = "Müəllif müraciəti haqqında - RTXP";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Hörmətli {userName},</h2>
                <p>Təəssüf ki, müəllif müraciətiniz qəbul edilmədi.</p>
                <p><strong>Səbəb:</strong> {reason}</p>
                <p>Siz yenidən müraciət edə bilərsiniz.</p>
                <p><small>RTXP Team</small></p>
            </body>
            </html>";

        await SendEmailAsync(toEmail, subject, body, true, ct);
    }

    public async Task SendNewAuthorRequestNotificationAsync(
        List<string> adminEmails,
        string applicantName,
        CancellationToken ct = default)
    {
        var subject = "🔔 Yeni müəllif müraciəti - RTXP Admin";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Yeni müəllif müraciəti</h2>
                <p><strong>{applicantName}</strong> müəllif olmaq üçün müraciət göndərdi.</p>
                <p>Admin panelinə daxil olaraq müraciəti yoxlaya bilərsiniz.</p>
                <p><small>RTXP System</small></p>
            </body>
            </html>";

        await SendEmailAsync(adminEmails, subject, body, true, ct);
    }

    public async Task SendNewCommentNotificationAsync(
        List<string> adminEmails,
        string contentTitle,
        string commentText,
        CancellationToken ct = default)
    {
        var subject = "🔔 Yeni şərh - RTXP Admin";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Yeni şərh</h2>
                <p><strong>Məzmun:</strong> {contentTitle}</p>
                <p><strong>Şərh:</strong> {commentText}</p>
                <p>Admin panelinə daxil olaraq şərhi yoxlaya bilərsiniz.</p>
                <p><small>RTXP System</small></p>
            </body>
            </html>";

        await SendEmailAsync(adminEmails, subject, body, true, ct);
    }
}

