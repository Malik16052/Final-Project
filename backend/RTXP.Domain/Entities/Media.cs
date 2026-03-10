using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.Entities;

public class Media
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Url { get; set; } = default!;          // /media/xxx.jpg və ya https://s3...
    public MediaType Type { get; set; }                  // Image/Pdf/Video...
    public string MimeType { get; set; } = default!;     // image/png, application/pdf, video/mp4
    public long SizeBytes { get; set; }                  // file size
    public string OriginalFileName { get; set; } = default!;

    public Guid UploadedByUserId { get; set; }           // kim upload edib
    public User UploadedByUser { get; set; } = default!;

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
