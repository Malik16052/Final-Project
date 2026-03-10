using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Common;

public record ContentCreateRequest(
    string Title,
    string Content,
    string? Excerpt,
    string? CoverImageUrl,
    Guid? CategoryId,
    string? Duration,
    string? VideoUrl,
    string? Type,
    List<Guid>? MediaIds
);
