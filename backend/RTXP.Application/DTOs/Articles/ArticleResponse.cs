using RTXP.Application.DTOs.Media;
using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Articles;

public record ArticleResponse(
    Guid Id,
    string Title,
    string Slug,
    string Content,
    string? Excerpt,
    string? CoverImageUrl,
    bool IsPublished,
    ContentStatus Status,
    Guid? AuthorId,
    string AuthorName,
    Guid? CategoryId,
    string? CategoryName,
    int Views,
    DateTimeOffset CreatedAt,
    List<Guid>? MediaIds = null,
    List<MediaResponse>? Media = null
);