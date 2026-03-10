using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Entities;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Repositories;

public class NewsRepository : BaseRepository<News>, INewsRepository
{
    public NewsRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<News?> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        return await DbSet
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .FirstOrDefaultAsync(n => n.Slug == slug && n.DeletedAt == null, ct);
    }

    public async Task<PagedResult<News>> GetPagedAsync(
        PagedRequest request,
        bool? isPublished = null,
        Guid? categoryId = null,
        CancellationToken ct = default)
    {
        var query = DbSet
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .Where(n => n.DeletedAt == null);

        if (isPublished.HasValue)
            query = query.Where(n => n.IsPublished == isPublished.Value);

        if (categoryId.HasValue)
            query = query.Where(n => n.CategoryId == categoryId.Value);

        var total = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return new PagedResult<News>(items, total, request.Page, request.PageSize);
    }

    public async Task<List<News>> GetLatestAsync(int count, CancellationToken ct = default)
    {
        return await DbSet
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Where(n => n.IsPublished && n.DeletedAt == null)
            .OrderByDescending(n => n.CreatedAt)
            .Take(count)
            .ToListAsync(ct);
    }

    public async Task<bool> SlugExistsAsync(string slug, CancellationToken ct = default)
    {
        return await DbSet.AnyAsync(n => n.Slug == slug && n.DeletedAt == null, ct);
    }

    public async Task<(IReadOnlyList<News> items, int total)> GetPublishedAsync(
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = DbSet
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Where(n => n.IsPublished && n.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task IncrementViewsAsync(Guid newsId, CancellationToken ct = default)
    {
        var news = await GetByIdAsync(newsId, ct);
        if (news != null)
        {
            news.Views++;
            await SaveChangesAsync(ct);
        }
    }
}

