using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Repositories;

public class CommentRepository : BaseRepository<Comment>, ICommentRepository
{
    public CommentRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<List<Comment>> GetByContentAsync(
        Guid contentId,
        ContentType contentType,
        CancellationToken ct = default)
    {
        return await DbSet
            .Include(c => c.User)
            .Include(c => c.Replies).ThenInclude(r => r.User)
            .Where(c => c.ContentId == contentId 
                && c.ContentType == contentType 
                && c.ParentId == null 
                && c.DeletedAt == null)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync(ct);
    }

    public async Task<List<Comment>> GetRepliesAsync(Guid parentId, CancellationToken ct = default)
    {
        return await DbSet
            .Include(c => c.User)
            .Where(c => c.ParentId == parentId && c.DeletedAt == null)
            .OrderBy(c => c.CreatedAt)
            .ToListAsync(ct);
    }

    public async Task<int> GetCountByContentAsync(
        Guid contentId,
        ContentType contentType,
        CancellationToken ct = default)
    {
        return await DbSet
            .CountAsync(c => c.ContentId == contentId 
                && c.ContentType == contentType 
                && c.DeletedAt == null, ct);
    }

    public async Task<(IReadOnlyList<Comment> items, int total)> GetForContentAsync(
        ContentType contentType,
        Guid contentId,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = DbSet
            .Include(c => c.User)
            .Include(c => c.Replies).ThenInclude(r => r.User)
            .Where(c => c.ContentType == contentType 
                && c.ContentId == contentId 
                && c.ParentId == null 
                && c.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task<List<Comment>> GetUserCommentsAsync(
        Guid userId,
        int count,
        CancellationToken ct = default)
    {
        return await DbSet
            .Include(c => c.User)
            .Where(c => c.UserId == userId && c.DeletedAt == null)
            .OrderByDescending(c => c.CreatedAt)
            .Take(count)
            .ToListAsync(ct);
    }
}

