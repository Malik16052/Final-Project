using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Repositories;

public class MediaRepository : BaseRepository<Media>, IMediaRepository
{
    public MediaRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<(IReadOnlyList<Media> items, int total)> GetByUserAsync(
        Guid userId,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = DbSet.Where(m => m.UploadedByUserId == userId);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(m => m.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task<List<Media>> GetByTypeAsync(MediaType mediaType, CancellationToken ct = default)
    {
        return await DbSet
            .Where(m => m.Type == mediaType)
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync(ct);
    }

    public async Task<long> GetTotalSizeByUserAsync(Guid userId, CancellationToken ct = default)
    {
        return await DbSet
            .Where(m => m.UploadedByUserId == userId)
            .SumAsync(m => m.SizeBytes, ct);
    }

    public async Task<List<Media>> GetUnusedMediaAsync(CancellationToken ct = default)
    {
        // Media-lar ki, heç bir məzmunda istifadə olunmur
        // Bu query complex ola bilər, sadələşdirilmiş variant:
        var usedMediaIds = await Context.Set<ArticleMedia>()
            .Select(am => am.MediaId)
            .Union(Context.Set<NewsMedia>().Select(nm => nm.MediaId))
            .Union(Context.Set<LessonMaterialMedia>().Select(lm => lm.MediaId))
            .ToListAsync(ct);

        return await DbSet
            .Where(m => !usedMediaIds.Contains(m.Id))
            .OrderBy(m => m.CreatedAt)
            .ToListAsync(ct);
    }
}

