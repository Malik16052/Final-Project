using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Services;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Interactions;

public class LikeService : ILikeService
{
    private readonly AppDbContext _db;

    public LikeService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<bool> LikeAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        var exists = await _db.Likes.AnyAsync(l => l.UserId == userId && l.ContentId == contentId && l.ContentType == contentType, ct);
        if (exists) return false;

        _db.Likes.Add(new Like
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

    public async Task<bool> UnlikeAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        var like = await _db.Likes.FirstOrDefaultAsync(l => l.UserId == userId && l.ContentId == contentId && l.ContentType == contentType, ct);
        if (like == null) return false;

        _db.Likes.Remove(like);
        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> HasLikedAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        return await _db.Likes.AnyAsync(l => l.UserId == userId && l.ContentId == contentId && l.ContentType == contentType, ct);
    }

    public async Task<int> GetLikeCountAsync(Guid contentId, ContentType contentType, CancellationToken ct = default)
    {
        return await _db.Likes.CountAsync(l => l.ContentId == contentId && l.ContentType == contentType, ct);
    }

    public async Task<List<Guid>> GetUserLikesAsync(Guid userId, ContentType? contentType = null, CancellationToken ct = default)
    {
        var query = _db.Likes.AsNoTracking().Where(l => l.UserId == userId);
        if (contentType.HasValue) query = query.Where(l => l.ContentType == contentType.Value);
        return await query.Select(l => l.ContentId).ToListAsync(ct);
    }
}


