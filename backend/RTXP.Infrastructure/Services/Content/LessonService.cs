using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Lessons;
using RTXP.Application.DTOs.Media;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Content;

public class LessonService : ILessonService
{
    private readonly AppDbContext _db;
    private readonly ILessonRepository _lessons;
    private readonly ISlugService _slugService;

    public LessonService(AppDbContext db, ILessonRepository lessons, ISlugService slugService)
    {
        _db = db;
        _lessons = lessons;
        _slugService = slugService;
    }

    public async Task<LessonResponse> CreateAsync(Guid authorId, ContentCreateRequest request, CancellationToken ct)
    {
        var author = await _db.Users.FirstOrDefaultAsync(u => u.Id == authorId && u.DeletedAt == null, ct);
        if (author == null) throw new AppException("Author tapılmadı", 404);

        var slug = await _slugService.GenerateUniqueSlugAsync<LessonMaterial>(
            request.Title,
            async s => (await _lessons.SlugExistsAsync(s, ct)) ? new LessonMaterial() : null,
            ct);

        var entity = new LessonMaterial
        {
            Title = request.Title.Trim(),
            Slug = slug,
            Description = request.Excerpt ?? request.Content,
            Content = request.Content,
            ImageUrl = request.CoverImageUrl,
            VideoUrl = request.VideoUrl,
            Duration = request.Duration,
            CategoryId = request.CategoryId,
            Type = request.Type ?? "Lesson",
            Instructor = author.FullName,
            AuthorId = authorId,
            IsPublished = false,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        };

        await _lessons.AddAsync(entity, ct);
        await _lessons.SaveAsync(ct);

        if (request.MediaIds is { Count: > 0 })
        {
            var order = 0;
            foreach (var mid in request.MediaIds.Distinct())
            {
                _db.LessonMaterialMedia.Add(new LessonMaterialMedia
                {
                    LessonMaterialId = entity.Id,
                    MediaId = mid,
                    SortOrder = order++
                });
            }
            await _db.SaveChangesAsync(ct);
        }

        var loaded = await _db.LessonMaterials
            .Include(l => l.User)
            .Include(l => l.Category)
            .Include(l => l.Media).ThenInclude(m => m.Media)
            .FirstAsync(l => l.Id == entity.Id, ct);

        return ToResponse(loaded);
    }

    public async Task<LessonResponse> UpdateAsync(Guid authorId, Guid lessonId, ContentUpdateRequest request, CancellationToken ct)
    {
        var entity = await _db.LessonMaterials
            .Include(l => l.User)
            .Include(l => l.Category)
            .FirstOrDefaultAsync(l => l.Id == lessonId && l.DeletedAt == null, ct);

        if (entity == null) throw new AppException("Lesson tapılmadı", 404);
        if (!await IsAdminOrOwner(authorId, entity.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        entity.Title = request.Title.Trim();
        entity.Description = request.Excerpt ?? request.Content;
        entity.Content = request.Content;
        entity.ImageUrl = request.CoverImageUrl;
        entity.VideoUrl = request.VideoUrl;
        entity.Duration = request.Duration;
        entity.CategoryId = request.CategoryId;
        if (!string.IsNullOrWhiteSpace(request.Type))
        {
            entity.Type = request.Type;
        }
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);

        if (request.MediaIds != null)
        {
            var existing = await _db.LessonMaterialMedia.Where(x => x.LessonMaterialId == lessonId).ToListAsync(ct);
            _db.LessonMaterialMedia.RemoveRange(existing);

            var order = 0;
            foreach (var mid in request.MediaIds.Distinct())
            {
                _db.LessonMaterialMedia.Add(new LessonMaterialMedia { LessonMaterialId = lessonId, MediaId = mid, SortOrder = order++ });
            }
            await _db.SaveChangesAsync(ct);
        }

        // Reload with media
        var reloaded = await _db.LessonMaterials
            .Include(l => l.User)
            .Include(l => l.Category)
            .Include(l => l.Media).ThenInclude(m => m.Media)
            .FirstAsync(l => l.Id == lessonId, ct);

        return ToResponse(reloaded);
    }

    public async Task<LessonResponse> GetBySlugAsync(string slug, CancellationToken ct)
    {
        var entity = await _lessons.GetBySlugAsync(slug, ct);
        if (entity == null || entity.DeletedAt != null) throw new AppException("Lesson tapılmadı", 404);
        return ToResponse(entity);
    }

    public async Task<PagedResult<LessonResponse>> GetPublishedAsync(PagedRequest request, CancellationToken ct)
    {
        var (items, total) = await _lessons.GetPublishedAsync(request.Page, request.PageSize, ct);
        var mapped = items.Select(ToResponse).ToList();
        return new PagedResult<LessonResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task<PagedResult<LessonResponse>> GetByAuthorAsync(Guid authorId, PagedRequest request, CancellationToken ct)
    {
        var query = _db.LessonMaterials
            .Include(l => l.User)
            .Include(l => l.Category)
            .Include(l => l.Media).ThenInclude(m => m.Media)
            .Where(l => l.DeletedAt == null && l.AuthorId == authorId);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        var mapped = items.Select(ToResponse).ToList();
        return new PagedResult<LessonResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task<PagedResult<LessonResponse>> GetAllAsync(PagedRequest request, CancellationToken ct)
    {
        var query = _db.LessonMaterials
            .Include(l => l.User)
            .Include(l => l.Category)
            .Include(l => l.Media).ThenInclude(m => m.Media)
            .Where(l => l.DeletedAt == null);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        var mapped = items.Select(ToResponse).ToList();
        return new PagedResult<LessonResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task PublishAsync(Guid actorId, Guid lessonId, bool isPublished, CancellationToken ct)
    {
        var entity = await _db.LessonMaterials.FirstOrDefaultAsync(l => l.Id == lessonId && l.DeletedAt == null, ct);
        if (entity == null) throw new AppException("Lesson tapılmadı", 404);

        if (!await IsAdminOrOwner(actorId, entity.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        entity.IsPublished = isPublished;
        entity.PublishedAt = isPublished ? DateTimeOffset.UtcNow : null;
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(Guid actorId, Guid lessonId, CancellationToken ct)
    {
        var entity = await _db.LessonMaterials
            .Include(l => l.Media)
            .FirstOrDefaultAsync(l => l.Id == lessonId, ct);
        if (entity == null) throw new AppException("Lesson tapılmadı", 404);

        if (!await IsAdminOrOwner(actorId, entity.AuthorId, ct))
            throw new AppException("İcazə yoxdur", 403);

        // Delete related media associations
        if (entity.Media != null && entity.Media.Any())
        {
            _db.LessonMaterialMedia.RemoveRange(entity.Media);
        }

        // Hard delete - remove from database
        _db.LessonMaterials.Remove(entity);
        await _db.SaveChangesAsync(ct);
    }

    private LessonResponse ToResponse(LessonMaterial l)
    {
        var authorName = l.User?.FullName ?? l.Instructor;
        var status = l.IsPublished ? ContentStatus.Published : ContentStatus.Draft;
        var categoryName = l.Category?.Name;
        var categoryId = l.Category?.Id;

        // Load media IDs and Media objects if Media collection is loaded
        List<Guid>? mediaIds = null;
        List<MediaResponse>? media = null;
        if (l.Media != null && l.Media.Any())
        {
            var orderedMedia = l.Media.OrderBy(m => m.SortOrder).ToList();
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

        return new LessonResponse(
            l.Id,
            l.Title,
            l.Slug,
            l.Description,
            l.Content,
            l.ImageUrl,
            l.IsPublished,
            status,
            l.AuthorId,
            authorName,
            categoryId,
            categoryName,
            l.Duration,
            l.VideoUrl,
            l.Type,
            l.Views,
            l.CreatedAt,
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


