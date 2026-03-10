using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Domain.Entities;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Content;

public class CategoryService : ICategoryService
{
    private readonly AppDbContext _db;
    private readonly ISlugService _slugService;

    public CategoryService(AppDbContext db, ISlugService slugService)
    {
        _db = db;
        _slugService = slugService;
    }

    public async Task<Category> CreateAsync(string name, string? description = null, CancellationToken ct = default)
    {
        var slugBase = _slugService.GenerateSlug(name);
        var slug = slugBase;
        var i = 2;
        while (await _db.Categories.AnyAsync(c => c.Slug == slug, ct))
        {
            slug = $"{slugBase}-{i++}";
        }

        var entity = new Category
        {
            Name = name.Trim(),
            Slug = slug,
            Description = description,
            IsActive = true,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        };

        _db.Categories.Add(entity);
        await _db.SaveChangesAsync(ct);
        return entity;
    }

    public async Task<Category> UpdateAsync(Guid categoryId, string name, string? description = null, CancellationToken ct = default)
    {
        var entity = await _db.Categories.FirstOrDefaultAsync(c => c.Id == categoryId && c.DeletedAt == null, ct);
        if (entity == null) throw new AppException("Category tapılmadı", 404);

        entity.Name = name.Trim();
        entity.Description = description;
        entity.UpdatedAt = DateTimeOffset.UtcNow;

        await _db.SaveChangesAsync(ct);
        return entity;
    }

    public async Task<bool> DeleteAsync(Guid categoryId, CancellationToken ct = default)
    {
        var entity = await _db.Categories.FirstOrDefaultAsync(c => c.Id == categoryId && c.DeletedAt == null, ct);
        if (entity == null) return false;
        entity.DeletedAt = DateTimeOffset.UtcNow;
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<Category?> GetByIdAsync(Guid categoryId, CancellationToken ct = default)
    {
        return await _db.Categories.AsNoTracking().FirstOrDefaultAsync(c => c.Id == categoryId && c.DeletedAt == null, ct);
    }

    public async Task<Category?> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        return await _db.Categories.AsNoTracking().FirstOrDefaultAsync(c => c.Slug == slug && c.DeletedAt == null, ct);
    }

    public async Task<List<Category>> GetAllAsync(CancellationToken ct = default)
    {
        return await _db.Categories.AsNoTracking()
            .Where(c => c.DeletedAt == null)
            .OrderBy(c => c.Name)
            .ToListAsync(ct);
    }

    public async Task<List<Category>> GetActiveAsync(CancellationToken ct = default)
    {
        return await _db.Categories.AsNoTracking()
            .Where(c => c.DeletedAt == null && c.IsActive)
            .OrderBy(c => c.Name)
            .ToListAsync(ct);
    }
}


