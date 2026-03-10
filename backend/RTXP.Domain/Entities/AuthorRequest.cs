using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.Entities;

public class AuthorRequest
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }

    public User User { get; set; } = default!;

    public string? Motivation { get; set; }
    public string? Experience { get; set; }
    public string? PortfolioUrl { get; set; }
    public ContentStatus Status { get; set; } = ContentStatus.Pending;

    public Guid? ReviewedBy { get; set; }
    public User? Reviewer { get; set; }
    public string? Reason { get; set; }

    

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ReviewedAt { get; set; }
    public DateTimeOffset? DeletedAt { get; set; }


}
