using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.News;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Services;

public interface INewsService
{
    Task<NewsResponse> CreateAsync(Guid authorId, ContentCreateRequest request, CancellationToken ct);
    Task<NewsResponse> UpdateAsync(Guid authorId, Guid newsId, ContentUpdateRequest request, CancellationToken ct);

    Task<NewsResponse> GetBySlugAsync(string slug, CancellationToken ct);
    Task<PagedResult<NewsResponse>> GetPublishedAsync(PagedRequest request, CancellationToken ct);
    Task<PagedResult<NewsResponse>> GetByAuthorAsync(Guid authorId, PagedRequest request, CancellationToken ct);
    Task<PagedResult<NewsResponse>> GetAllAsync(PagedRequest request, CancellationToken ct);

    Task PublishAsync(Guid actorId, Guid newsId, bool isPublished, CancellationToken ct);
    Task DeleteAsync(Guid actorId, Guid newsId, CancellationToken ct); // admin-only (tövsiyə)
}
