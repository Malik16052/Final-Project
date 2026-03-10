using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Application.DTOs.Articles;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Media;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Content;

public class ArticleService : IArticleService
{
    private readonly AppDbContext _db;
    private readonly IArticleRepository _articles;
    private readonly ISlugService _slugService;

    public ArticleService(AppDbContext db, IArticleRepository articles, ISlugService slugService)
    {
        _db = db;
        _articles = articles;
        _slugService = slugService;
    }

    public async Task<ArticleResponse> CreateAsync(Guid authorId, ContentCreateRequest request, CancellationToken ct)
    {
        var author = await _db.Users.FirstOrDefaultAsync(u => u.Id == authorId && u.DeletedAt == null, ct);
        if (author == null) throw new AppException("Author tapılmadı", 404);

        var slug = await _slugService.GenerateUniqueSlugAsync<Article>(
            request.Title,
            async s => (await _articles.SlugExistsAsync(s, ct)) ? new Article() : null,
            ct);

        var article = new Article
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

        await _articles.AddAsync(article, ct);
        await _articles.SaveAsync(ct);

        // attach media ids (if provided)
        if (request.MediaIds is { Count: > 0 })
        {
            var order = 0;
            foreach (var mid in request.MediaIds.Distinct())
            {
                _db.ArticleMedia.Add(new ArticleMedia
                {
                    ArticleId = article.Id,
                    MediaId = mid,
                    SortOrder = order++
                });
            }
            await _db.SaveChangesAsync(ct);
        }

        // reload for response
        var loaded = await _db.Articles
            .Include(a => a.Author)
            .Include(a => a.Category)
            .Include(a => a.Media).ThenInclude(m => m.Media)
            .FirstAsync(a => a.Id == article.Id, ct);

        return ToResponse(loaded);
    }

    public async Task<ArticleResponse> UpdateAsync(Guid authorId, Guid articleId, ContentUpdateRequest request, CancellationToken ct)
    {
        var article = await _db.Articles
            .Include(a => a.Author)
            .Include(a => a.Category)
            .FirstOrDefaultAsync(a => a.Id == articleId && a.DeletedAt == null, ct);

        if (article == null) throw new AppException("Article tapılmadı", 404);
        if (!await IsAdminOrOwner(authorId, article.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        // update
        article.Title = request.Title.Trim();
        article.Content = request.Content;
        article.Excerpt = request.Excerpt;
        article.ImageUrl = request.CoverImageUrl;
        article.CategoryId = request.CategoryId;
        article.UpdatedAt = DateTimeOffset.UtcNow;

        // keep slug stable (can change if you want later)
        await _db.SaveChangesAsync(ct);

        // replace media (simple strategy)
        if (request.MediaIds != null)
        {
            var existing = await _db.ArticleMedia.Where(x => x.ArticleId == articleId).ToListAsync(ct);
            _db.ArticleMedia.RemoveRange(existing);

            var order = 0;
            foreach (var mid in request.MediaIds.Distinct())
            {
                _db.ArticleMedia.Add(new ArticleMedia
                {
                    ArticleId = articleId,
                    MediaId = mid,
                    SortOrder = order++
                });
            }
            await _db.SaveChangesAsync(ct);
        }

        // Reload with category and media
        var reloaded = await _db.Articles
            .Include(a => a.Author)
            .Include(a => a.Category)
            .Include(a => a.Media).ThenInclude(m => m.Media)
            .FirstAsync(a => a.Id == articleId, ct);
        return ToResponse(reloaded);
    }

    public async Task<ArticleResponse> GetBySlugAsync(string slug, CancellationToken ct)
    {
        var article = await _articles.GetBySlugAsync(slug, ct);
        if (article == null || article.DeletedAt != null) throw new AppException("Article tapılmadı", 404);

        return ToResponse(article);
    }

    public async Task<PagedResult<ArticleResponse>> GetPublishedAsync(PagedRequest request, CancellationToken ct)
    {
        var (items, total) = await _articles.GetPublishedAsync(request.Page, request.PageSize, ct);
        var mapped = items.Select(ToResponse).ToList();
        return new PagedResult<ArticleResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task<PagedResult<ArticleResponse>> GetByAuthorAsync(Guid authorId, PagedRequest request, CancellationToken ct)
    {
        var result = await _articles.GetPagedAsync(request, isPublished: null, categoryId: null, authorId: authorId, ct);
        var mapped = result.Items.Select(ToResponse).ToList();
        return new PagedResult<ArticleResponse>(mapped, result.Total, request.Page, request.PageSize);
    }

    public async Task<PagedResult<ArticleResponse>> GetAllAsync(PagedRequest request, CancellationToken ct)
    {
        var result = await _articles.GetPagedAsync(request, isPublished: null, categoryId: null, authorId: null, ct);
        var mapped = result.Items.Select(ToResponse).ToList();
        return new PagedResult<ArticleResponse>(mapped, result.Total, request.Page, request.PageSize);
    }

    public async Task PublishAsync(Guid actorId, Guid articleId, bool isPublished, CancellationToken ct)
    {
        var article = await _db.Articles.FirstOrDefaultAsync(a => a.Id == articleId && a.DeletedAt == null, ct);
        if (article == null) throw new AppException("Article tapılmadı", 404);

        if (!await IsAdminOrOwner(actorId, article.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        article.IsPublished = isPublished;
        article.PublishedAt = isPublished ? DateTimeOffset.UtcNow : null;
        article.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(Guid actorId, Guid articleId, CancellationToken ct)
    {
        var article = await _db.Articles
            .Include(a => a.Media)
            .FirstOrDefaultAsync(a => a.Id == articleId, ct);
        if (article == null) throw new AppException("Article tapılmadı", 404);

        if (!await IsAdminOrOwner(actorId, article.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        // Delete related media associations
        if (article.Media != null && article.Media.Any())
        {
            _db.ArticleMedia.RemoveRange(article.Media);
        }

        // Hard delete - remove from database
        _db.Articles.Remove(article);
        await _db.SaveChangesAsync(ct);
    }

    private ArticleResponse ToResponse(Article article)
    {
        var authorName = article.Author?.FullName ?? "Unknown";
        var status = article.IsPublished ? ContentStatus.Published : ContentStatus.Draft;

        // Load media IDs and Media objects if Media collection is loaded
        List<Guid>? mediaIds = null;
        List<MediaResponse>? media = null;
        if (article.Media != null && article.Media.Any())
        {
            var orderedMedia = article.Media.OrderBy(m => m.SortOrder).ToList();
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

        return new ArticleResponse(
            article.Id,
            article.Title,
            article.Slug,
            article.Content,
            article.Excerpt,
            article.ImageUrl,
            article.IsPublished,
            status,
            article.AuthorId,
            authorName,
            article.CategoryId,
            article.Category?.Name,
            article.Views,
            article.CreatedAt,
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


