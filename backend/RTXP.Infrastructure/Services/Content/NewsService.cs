using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Media;
using RTXP.Application.DTOs.News;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Content;

public class NewsService : INewsService
{
    private readonly AppDbContext _db;
    private readonly INewsRepository _news;
    private readonly ISlugService _slugService;

    public NewsService(AppDbContext db, INewsRepository news, ISlugService slugService)
    {
        _db = db;
        _news = news;
        _slugService = slugService;
    }

    public async Task<NewsResponse> CreateAsync(Guid authorId, ContentCreateRequest request, CancellationToken ct)
    {
        var author = await _db.Users.FirstOrDefaultAsync(u => u.Id == authorId && u.DeletedAt == null, ct);
        if (author == null) throw new AppException("Author tapılmadı", 404);

        var slug = await _slugService.GenerateUniqueSlugAsync<News>(
            request.Title,
            async s => (await _news.SlugExistsAsync(s, ct)) ? new News() : null,
            ct);

        var entity = new News
        {
            Title = request.Title.Trim(),
            Content = request.Content,
            Excerpt = request.Excerpt,
            ImageUrl = request.CoverImageUrl,
            Slug = slug,
            AuthorId = authorId,
            CategoryId = request.CategoryId,
            IsPublished = false,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        };

        await _news.AddAsync(entity, ct);
        await _news.SaveAsync(ct);

        if (request.MediaIds is { Count: > 0 })
        {
            var order = 0;
            foreach (var mid in request.MediaIds.Distinct())
            {
                _db.NewsMedia.Add(new NewsMedia { NewsId = entity.Id, MediaId = mid, SortOrder = order++ });
            }
            await _db.SaveChangesAsync(ct);
        }

        var loaded = await _db.News
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .FirstAsync(n => n.Id == entity.Id, ct);

        return ToResponse(loaded);
    }

    public async Task<NewsResponse> UpdateAsync(Guid authorId, Guid newsId, ContentUpdateRequest request, CancellationToken ct)
    {
        var entity = await _db.News
            .Include(n => n.Author)
            .Include(n => n.Category)
            .FirstOrDefaultAsync(n => n.Id == newsId && n.DeletedAt == null, ct);

        if (entity == null) throw new AppException("News tapılmadı", 404);
        if (!await IsAdminOrOwner(authorId, entity.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        entity.Title = request.Title.Trim();
        entity.Content = request.Content;
        entity.Excerpt = request.Excerpt;
        entity.ImageUrl = request.CoverImageUrl;
        entity.CategoryId = request.CategoryId;
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);

        if (request.MediaIds != null)
        {
            var existing = await _db.NewsMedia.Where(x => x.NewsId == newsId).ToListAsync(ct);
            _db.NewsMedia.RemoveRange(existing);

            var order = 0;
            foreach (var mid in request.MediaIds.Distinct())
            {
                _db.NewsMedia.Add(new NewsMedia { NewsId = newsId, MediaId = mid, SortOrder = order++ });
            }
            await _db.SaveChangesAsync(ct);
        }

        // Reload with category and media
        var reloaded = await _db.News
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .FirstAsync(n => n.Id == newsId, ct);
        return ToResponse(reloaded);
    }

    public async Task<NewsResponse> GetBySlugAsync(string slug, CancellationToken ct)
    {
        var entity = await _db.News
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .FirstOrDefaultAsync(n => n.Slug == slug && n.DeletedAt == null, ct);
        if (entity == null) throw new AppException("News tapılmadı", 404);
        return ToResponse(entity);
    }

    public async Task<PagedResult<NewsResponse>> GetPublishedAsync(PagedRequest request, CancellationToken ct)
    {
        var query = _db.News
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .Where(n => n.IsPublished && n.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        var mapped = items.Select(ToResponse).ToList();
        return new PagedResult<NewsResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task<PagedResult<NewsResponse>> GetByAuthorAsync(Guid authorId, PagedRequest request, CancellationToken ct)
    {
        var query = _db.News
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .Where(n => n.DeletedAt == null && n.AuthorId == authorId);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        var mapped = items.Select(ToResponse).ToList();
        return new PagedResult<NewsResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task<PagedResult<NewsResponse>> GetAllAsync(PagedRequest request, CancellationToken ct)
    {
        var query = _db.News
            .Include(n => n.Author)
            .Include(n => n.Category)
            .Include(n => n.Media).ThenInclude(m => m.Media)
            .Where(n => n.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        var mapped = items.Select(ToResponse).ToList();
        return new PagedResult<NewsResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task PublishAsync(Guid actorId, Guid newsId, bool isPublished, CancellationToken ct)
    {
        var entity = await _db.News.FirstOrDefaultAsync(n => n.Id == newsId && n.DeletedAt == null, ct);
        if (entity == null) throw new AppException("News tapılmadı", 404);

        if (!await IsAdminOrOwner(actorId, entity.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        entity.IsPublished = isPublished;
        entity.PublishedAt = isPublished ? DateTimeOffset.UtcNow : null;
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(Guid actorId, Guid newsId, CancellationToken ct)
    {
        var entity = await _db.News
            .Include(n => n.Media)
            .FirstOrDefaultAsync(n => n.Id == newsId, ct);
        if (entity == null) throw new AppException("News tapılmadı", 404);

        if (!await IsAdminOrOwner(actorId, entity.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        // Delete related media associations
        if (entity.Media != null && entity.Media.Any())
        {
            _db.NewsMedia.RemoveRange(entity.Media);
        }

        // Hard delete - remove from database
        _db.News.Remove(entity);
        await _db.SaveChangesAsync(ct);
    }

    private NewsResponse ToResponse(News n)
    {
        var authorName = n.Author?.FullName ?? "Unknown";
        var status = n.IsPublished ? ContentStatus.Published : ContentStatus.Draft;
        var categoryName = n.Category?.Name;
        var categoryId = n.Category?.Id;

        // Load media IDs and Media objects if Media collection is loaded
        List<Guid>? mediaIds = null;
        List<MediaResponse>? media = null;
        if (n.Media != null && n.Media.Any())
        {
            var orderedMedia = n.Media.OrderBy(m => m.SortOrder).ToList();
            mediaIds = orderedMedia.Select(m => m.MediaId).ToList();

            // Map Media entities to MediaResponse DTOs
            media = orderedMedia
                .Where(m => m.Media != null)
                .Select(m => new MediaResponse
                {
                    Id = m.Media.Id,
                    Url = $"/api/media/{m.Media.Id}/serve", // Use proxy URL
                    Type = m.Media.Type,
                    MimeType = m.Media.MimeType,
                    SizeBytes = m.Media.SizeBytes,
                    OriginalFileName = m.Media.OriginalFileName,
                    CreatedAt = m.Media.CreatedAt
                })
                .ToList();
        }

        return new NewsResponse(
            n.Id,
            n.Title,
            n.Slug,
            n.Content,
            n.Excerpt,
            n.ImageUrl,
            n.IsPublished,
            status,
            n.AuthorId ?? Guid.Empty,
            authorName,
            categoryId,
            categoryName,
            n.Views,
            n.CreatedAt,
            mediaIds,
            media
        );
    }

    private async Task<bool> IsAdminOrOwner(Guid actorId, Guid? ownerId, CancellationToken ct)
    {
        if (ownerId.HasValue && ownerId.Value == actorId) return true;
        return await _db.UserRoles.AnyAsync(r => r.UserId == actorId && r.Role == UserRoles.Admin, ct);
    }
}


