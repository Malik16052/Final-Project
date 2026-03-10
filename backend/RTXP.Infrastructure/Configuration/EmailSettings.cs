namespace RTXP.Infrastructure.Configuration;

/// <summary>
/// Email konfiqurasiya settings
/// </summary>
public class EmailSettings
{
    public string SmtpHost { get; set; } = default!;
    public int SmtpPort { get; set; }
    public bool EnableSsl { get; set; } = true;
    public string FromEmail { get; set; } = default!;
    public string FromName { get; set; } = default!;
    public string Username { get; set; } = default!;
    public string Password { get; set; } = default!;
}

