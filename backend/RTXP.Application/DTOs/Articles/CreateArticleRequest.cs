using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Articles;

public record CreateArticleRequest(
    string Title,
    string Content,
    string? Excerpt,
    string? CoverImageUrl,
    List<Guid>? MediaIds
);
