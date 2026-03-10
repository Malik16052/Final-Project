using RTXP.Application.DTOs.Search;

namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// Search service with BM25 full-text search and smart filtering
/// </summary>
public interface ISearchService
{
    /// <summary>
    /// Performs smart search across articles, news, and lessons
    /// Searches by title, author, date, and content using BM25 algorithm
    /// </summary>
    Task<SearchResponse> SearchAsync(SearchRequest request, CancellationToken ct = default);
}

