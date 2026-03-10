using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Application.DTOs.Comments;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Interactions;

public class CommentService : ICommentService
{
    private readonly AppDbContext _db;
    private readonly ICommentRepository _comments;

    public CommentService(AppDbContext db, ICommentRepository comments)
    {
        _db = db;
        _comments = comments;
    }

    public async Task<CommentResponse> CreateAsync(Guid userId, CommentCreateRequest request, CancellationToken ct)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);
        if (user == null) throw new AppException("User tapılmadı", 404);

        if (request.ParentId.HasValue)
        {
            var parent = await _db.Comments.FirstOrDefaultAsync(c => c.Id == request.ParentId && c.DeletedAt == null, ct);
            if (parent == null) throw new AppException("Parent comment tapılmadı", 404);
        }

        var entity = new Comment
        {
            UserId = userId,
            ContentType = request.ContentType,
            ContentId = request.ContentId,
            ParentId = request.ParentId,
            Text = request.Text,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        };

        await _comments.AddAsync(entity, ct);
        await _comments.SaveAsync(ct);

        return new CommentResponse(entity.Id, userId, user.FullName, entity.Text, entity.ParentId, entity.CreatedAt, null);
    }

    public async Task<CommentResponse> UpdateAsync(Guid userId, Guid commentId, UpdateCommentRequest request, CancellationToken ct)
    {
        var entity = await _db.Comments
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == commentId && c.DeletedAt == null, ct);

        if (entity == null) throw new AppException("Comment tapılmadı", 404);
        if (entity.UserId != userId) throw new AppException("İcazə yoxdur", 403);

        entity.Text = request.Text;
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);

        return new CommentResponse(entity.Id, entity.UserId, entity.User?.FullName ?? "Unknown", entity.Text, entity.ParentId, entity.CreatedAt, entity.UpdatedAt);
    }

    public async Task DeleteAsync(Guid userId, Guid commentId, CancellationToken ct)
    {
        var entity = await _db.Comments.FirstOrDefaultAsync(c => c.Id == commentId && c.DeletedAt == null, ct);
        if (entity == null) throw new AppException("Comment tapılmadı", 404);
        if (entity.UserId != userId) throw new AppException("İcazə yoxdur", 403);

        entity.DeletedAt = DateTimeOffset.UtcNow;
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    public async Task<PagedResult<CommentResponse>> GetForContentAsync(Guid contentId, int contentType, PagedRequest request, CancellationToken ct)
    {
        if (!Enum.IsDefined(typeof(ContentType), contentType))
            throw new AppException("ContentType yanlışdır", 400);

        var type = (ContentType)contentType;
        var (items, total) = await _comments.GetForContentAsync(type, contentId, request.Page, request.PageSize, ct);

        // load usernames
        var allUserIds = items.SelectMany(i => new[] { i.UserId }.Concat(i.Replies?.Select(r => r.UserId) ?? Enumerable.Empty<Guid>())).Distinct().ToList();
        var users = await _db.Users.Where(u => allUserIds.Contains(u.Id)).ToDictionaryAsync(u => u.Id, u => u.FullName, ct);

        var mapped = items.Select(c =>
        {
            var name = users.TryGetValue(c.UserId, out var n) ? n : "Unknown";
            var replies = c.Replies?.Where(r => r.DeletedAt == null).Select(r =>
            {
                var replyName = users.TryGetValue(r.UserId, out var rn) ? rn : "Unknown";
                return new CommentResponse(r.Id, r.UserId, replyName, r.Text, r.ParentId, r.CreatedAt, r.UpdatedAt, null);
            }).ToList();
            return new CommentResponse(c.Id, c.UserId, name, c.Text, c.ParentId, c.CreatedAt, c.UpdatedAt, replies);
        }).ToList();

        return new PagedResult<CommentResponse>(mapped, total, request.Page, request.PageSize);
    }
}


