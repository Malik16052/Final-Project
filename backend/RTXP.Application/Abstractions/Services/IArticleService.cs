using RTXP.Application.DTOs.Articles;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Services;

public interface IArticleService
{
    Task<ArticleResponse> CreateAsync(Guid authorId, ContentCreateRequest request, CancellationToken ct);
    Task<ArticleResponse> UpdateAsync(Guid authorId, Guid articleId, ContentUpdateRequest request, CancellationToken ct);

    Task<ArticleResponse> GetBySlugAsync(string slug, CancellationToken ct);
    Task<PagedResult<ArticleResponse>> GetPublishedAsync(PagedRequest request, CancellationToken ct);
    Task<PagedResult<ArticleResponse>> GetByAuthorAsync(Guid authorId, PagedRequest request, CancellationToken ct);
    Task<PagedResult<ArticleResponse>> GetAllAsync(PagedRequest request, CancellationToken ct);

    Task PublishAsync(Guid actorId, Guid articleId, bool isPublished, CancellationToken ct);
    Task DeleteAsync(Guid actorId, Guid articleId, CancellationToken ct);
}
