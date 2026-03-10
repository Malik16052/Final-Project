using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Interactions;

public class FavoriteService : IFavoriteService
{
    private readonly AppDbContext _db;

    public FavoriteService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<bool> AddToFavoritesAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        var exists = await _db.Favorites.AnyAsync(f => f.UserId == userId && f.ContentId == contentId && f.ContentType == contentType, ct);
        if (exists) return false;

        _db.Favorites.Add(new Domain.Entities.Favorite
        {
            UserId = userId,
            ContentId = contentId,
            ContentType = contentType,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        });

        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> RemoveFromFavoritesAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        var fav = await _db.Favorites.FirstOrDefaultAsync(f => f.UserId == userId && f.ContentId == contentId && f.ContentType == contentType, ct);
        if (fav == null) return false;

        _db.Favorites.Remove(fav);
        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> IsFavoriteAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        return await _db.Favorites.AnyAsync(f => f.UserId == userId && f.ContentId == contentId && f.ContentType == contentType, ct);
    }

    public async Task<PagedResult<object>> GetUserFavoritesAsync(Guid userId, ContentType? contentType, PagedRequest request, CancellationToken ct = default)
    {
        var query = _db.Favorites.AsNoTracking().Where(f => f.UserId == userId);
        if (contentType.HasValue) query = query.Where(f => f.ContentType == contentType.Value);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(f => f.CreatedAt)
            .Skip(request.Skip)
            .Take(request.PageSize)
            .Select(f => new { f.ContentId, f.ContentType, f.CreatedAt })
            .ToListAsync(ct);

        return new PagedResult<object>(items.Cast<object>().ToList(), total, request.Page, request.PageSize);
    }

    public async Task<int> GetFavoriteCountAsync(Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        return await _db.Favorites.CountAsync(f => f.ContentId == contentId && f.ContentType == contentType, ct);
    }
}


