using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Entities;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Repositories;

public class LessonRepository : BaseRepository<LessonMaterial>, ILessonRepository
{
    public LessonRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<LessonMaterial?> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        return await DbSet
            .Include(l => l.User)
            .Include(l => l.Category)
            .Include(l => l.Media).ThenInclude(m => m.Media)
            .FirstOrDefaultAsync(l => l.Slug == slug && l.DeletedAt == null, ct);
    }

    public async Task<PagedResult<LessonMaterial>> GetPagedAsync(
        PagedRequest request,
        bool? isPublished = null,
        Guid? categoryId = null,
        string? type = null,
        CancellationToken ct = default)
    {
        var query = DbSet
            .Include(l => l.User)
            .Include(l => l.Category)
            .Include(l => l.Media).ThenInclude(m => m.Media)
            .Where(l => l.DeletedAt == null);

        if (isPublished.HasValue)
            query = query.Where(l => l.IsPublished == isPublished.Value);

        if (categoryId.HasValue)
            query = query.Where(l => l.CategoryId == categoryId.Value);

        if (!string.IsNullOrWhiteSpace(type))
            query = query.Where(l => l.Type == type);

        var total = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return new PagedResult<LessonMaterial>(items, total, request.Page, request.PageSize);
    }

    public async Task<List<LessonMaterial>> GetByCategoryAsync(
        Guid categoryId, 
        int count, 
        CancellationToken ct = default)
    {
        return await DbSet
            .Include(l => l.User)
            .Where(l => l.CategoryId == categoryId && l.IsPublished && l.DeletedAt == null)
            .OrderByDescending(l => l.CreatedAt)
            .Take(count)
            .ToListAsync(ct);
    }

    public async Task<bool> SlugExistsAsync(string slug, CancellationToken ct = default)
    {
        return await DbSet.AnyAsync(l => l.Slug == slug && l.DeletedAt == null, ct);
    }

    public async Task<(IReadOnlyList<LessonMaterial> items, int total)> GetPublishedAsync(
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = DbSet
            .Include(l => l.User)
            .Include(l => l.Category)
            .Include(l => l.Media).ThenInclude(m => m.Media)
            .Where(l => l.IsPublished && l.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task IncrementViewsAsync(Guid lessonId, CancellationToken ct = default)
    {
        var lesson = await GetByIdAsync(lessonId, ct);
        if (lesson != null)
        {
            lesson.Views++;
            await SaveChangesAsync(ct);
        }
    }
}

