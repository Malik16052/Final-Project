using RTXP.Application.DTOs.Common;
using RTXP.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Repositories;

public interface IArticleRepository
{
    Task AddAsync(Article article, CancellationToken ct);

    Task<Article?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<Article?> GetBySlugAsync(string slug, CancellationToken ct);
    Task<bool> SlugExistsAsync(string slug, CancellationToken ct);

    Task<(IReadOnlyList<Article> items, int total)> GetPublishedAsync(int page, int pageSize, CancellationToken ct);
    Task<PagedResult<Article>> GetPagedAsync(PagedRequest request, bool? isPublished = null, Guid? categoryId = null, Guid? authorId = null, CancellationToken ct = default);

    Task SaveAsync(CancellationToken ct);
}
