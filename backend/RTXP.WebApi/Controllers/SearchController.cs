using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Search;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SearchController : ControllerBase
{
    private readonly ISearchService _searchService;

    public SearchController(ISearchService searchService)
    {
        _searchService = searchService;
    }

    /// <summary>
    /// Smart search - searches across articles, news, and lessons
    /// Uses BM25 algorithm for full-text search
    /// </summary>
    /// <param name="query">Search query text</param>
    /// <param name="page">Page number (default: 1)</param>
    /// <param name="pageSize">Page size (default: 10)</param>
    /// <param name="title">Filter by title (optional)</param>
    /// <param name="authorName">Filter by author name (optional)</param>
    /// <param name="fromDate">Filter by date from (optional)</param>
    /// <param name="toDate">Filter by date to (optional)</param>
    /// <param name="searchInArticles">Search in articles (default: true)</param>
    /// <param name="searchInNews">Search in news (default: true)</param>
    /// <param name="searchInLessons">Search in lessons (default: true)</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Search results with relevance scores</returns>
    [HttpGet]
    public async Task<ActionResult<SearchResponse>> Search(
        [FromQuery] string query,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? title = null,
        [FromQuery] string? authorName = null,
        [FromQuery] DateTimeOffset? fromDate = null,
        [FromQuery] DateTimeOffset? toDate = null,
        [FromQuery] bool searchInArticles = true,
        [FromQuery] bool searchInNews = true,
        [FromQuery] bool searchInLessons = true,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            return BadRequest("Search query cannot be empty");
        }

        var request = new SearchRequest(
            Query: query,
            Page: page,
            PageSize: pageSize,
            Title: title,
            AuthorName: authorName,
            FromDate: fromDate,
            ToDate: toDate,
            SearchInArticles: searchInArticles,
            SearchInNews: searchInNews,
            SearchInLessons: searchInLessons
        );

        var result = await _searchService.SearchAsync(request, ct);
        return Ok(result);
    }
}

