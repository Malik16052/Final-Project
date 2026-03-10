using RTXP.Domain.Entities;


namespace RTXP.Application.Abstractions.Repositories;

public interface INewsRepository
{
    Task AddAsync(News news, CancellationToken ct);

    Task<News?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<News?> GetBySlugAsync(string slug, CancellationToken ct);
    Task<bool> SlugExistsAsync(string slug, CancellationToken ct);

    Task<(IReadOnlyList<News> items, int total)> GetPublishedAsync(int page, int pageSize, CancellationToken ct);

    Task SaveAsync(CancellationToken ct);
}
