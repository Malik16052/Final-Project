using RTXP.Domain.Enums;

namespace RTXP.Application.DTOs.Media;

public class MediaResponse
{
    public Guid Id { get; set; }
    public string Url { get; set; } = default!;
    public MediaType Type { get; set; }
    public string MimeType { get; set; } = default!;
    public long SizeBytes { get; set; }
    public string OriginalFileName { get; set; } = default!;
    public DateTimeOffset CreatedAt { get; set; }
}
