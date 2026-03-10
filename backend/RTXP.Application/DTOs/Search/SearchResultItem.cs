using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Search;

/// <summary>
/// Unified search result item for all content types
/// </summary>
public record SearchResultItem(
    Guid Id,
    string Title,
    string Slug,
    string? Excerpt,
    string? ImageUrl,
    string ContentType, // "Article", "News", "Lesson"
    string AuthorName,
    DateTimeOffset CreatedAt,
    DateTimeOffset? PublishedAt,
    double RelevanceScore
);

