using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.News;

public record CreateNewsRequest(
    string Title,
    string Content,
    string? Excerpt,
    string? CoverImageUrl,
    Guid CategoryId,
    List<Guid>? MediaIds
);
