using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Search;

/// <summary>
/// Smart search request - searches by title, author, date, and content
/// </summary>
public record SearchRequest(
    string Query,
    int Page = 1,
    int PageSize = 10,
    string? Title = null,
    string? AuthorName = null,
    DateTimeOffset? FromDate = null,
    DateTimeOffset? ToDate = null,
    bool SearchInArticles = true,
    bool SearchInNews = true,
    bool SearchInLessons = true
);

