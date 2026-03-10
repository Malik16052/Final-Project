using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Authors;

public record AuthorRequestResponse(
    Guid Id,
    Guid UserId,
    string UserEmail,
    string UserName,
    string Reason,
    string? Experience,
    string? PortfolioUrl,
    ContentStatus Status,
    Guid? ReviewedBy,
    string? ReviewerName,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt,
    DateTimeOffset? ReviewedAt
);
