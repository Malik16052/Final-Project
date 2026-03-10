using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Entities;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Repositories;

public class ArticleRepository : BaseRepository<Article>, IArticleRepository
{
    public ArticleRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<Article?> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        return await DbSet
            .Include(a => a.Author)
            .Include(a => a.Category)
            .Include(a => a.Media).ThenInclude(m => m.Media)
            .FirstOrDefaultAsync(a => a.Slug == slug && a.DeletedAt == null, ct);
    }

    public async Task<PagedResult<Article>> GetPagedAsync(
        PagedRequest request, 
        bool? isPublished = null,
        Guid? categoryId = null,
        Guid? authorId = null,
        CancellationToken ct = default)
    {
        var query = DbSet
            .Include(a => a.Author)
            .Include(a => a.Category)
            .Include(a => a.Media).ThenInclude(m => m.Media)
            .Where(a => a.DeletedAt == null);

        if (isPublished.HasValue)
            query = query.Where(a => a.IsPublished == isPublished.Value);

        if (categoryId.HasValue)
            query = query.Where(a => a.CategoryId == categoryId.Value);

        if (authorId.HasValue)
            query = query.Where(a => a.AuthorId == authorId.Value);

        var total = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return new PagedResult<Article>(items, total, request.Page, request.PageSize);
    }

    public async Task<List<Article>> GetPopularAsync(int count, CancellationToken ct = default)
    {
        return await DbSet
            .Include(a => a.Author)
            .Include(a => a.Category)
            .Where(a => a.IsPublished && a.DeletedAt == null)
            .OrderByDescending(a => a.Views)
            .Take(count)
            .ToListAsync(ct);
    }

    public async Task<bool> SlugExistsAsync(string slug, CancellationToken ct = default)
    {
        return await DbSet.AnyAsync(a => a.Slug == slug && a.DeletedAt == null, ct);
    }

    public async Task<(IReadOnlyList<Article> items, int total)> GetPublishedAsync(
        int page, 
        int pageSize, 
        CancellationToken ct = default)
    {
        var query = DbSet
            .Include(a => a.Author)
            .Include(a => a.Category)
            .Include(a => a.Media).ThenInclude(m => m.Media)
            .Where(a => a.IsPublished && a.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task IncrementViewsAsync(Guid articleId, CancellationToken ct = default)
    {
        var article = await GetByIdAsync(articleId, ct);
        if (article != null)
        {
            article.Views++;
            await SaveChangesAsync(ct);
        }
    }
}

