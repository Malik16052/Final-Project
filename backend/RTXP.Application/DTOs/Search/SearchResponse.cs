using RTXP.Application.DTOs.Common;

namespace RTXP.Application.DTOs.Search;

/// <summary>
/// Search response with paginated results
/// </summary>
public record SearchResponse(
    PagedResult<SearchResultItem> Results,
    string Query,
    int TotalResults
);

