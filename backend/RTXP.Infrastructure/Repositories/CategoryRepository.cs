using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Domain.Entities;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Repositories;

public class CategoryRepository : BaseRepository<Category>, ICategoryRepository
{
    public CategoryRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<Category?> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        return await DbSet
            .FirstOrDefaultAsync(c => c.Slug == slug && c.DeletedAt == null, ct);
    }

    public async Task<(IReadOnlyList<Category> items, int total)> GetAllAsync(
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = DbSet.Where(c => c.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(c => c.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task<List<Category>> GetAllActiveAsync(CancellationToken ct = default)
    {
        return await DbSet
            .Where(c => c.IsActive && c.DeletedAt == null)
            .OrderBy(c => c.Name)
            .ToListAsync(ct);
    }

    public async Task<bool> SlugExistsAsync(string slug, Guid? excludeId = null, CancellationToken ct = default)
    {
        var query = DbSet.Where(c => c.Slug == slug && c.DeletedAt == null);
        
        if (excludeId.HasValue)
            query = query.Where(c => c.Id != excludeId.Value);

        return await query.AnyAsync(ct);
    }

    public async Task<int> GetContentCountAsync(Guid categoryId, CancellationToken ct = default)
    {
        // Articles + News + Lessons sayını hesablayır
        var articlesCount = await Context.Set<Article>()
            .CountAsync(a => a.CategoryId == categoryId && a.DeletedAt == null, ct);
        
        var newsCount = await Context.Set<News>()
            .CountAsync(n => n.CategoryId == categoryId && n.DeletedAt == null, ct);
        
        var lessonsCount = await Context.Set<LessonMaterial>()
            .CountAsync(l => l.CategoryId == categoryId && l.DeletedAt == null, ct);

        return articlesCount + newsCount + lessonsCount;
    }
}

