using RTXP.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Repositories;

public interface ILessonRepository
{
    Task AddAsync(LessonMaterial lesson, CancellationToken ct);

    Task<LessonMaterial?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<LessonMaterial?> GetBySlugAsync(string slug, CancellationToken ct);
    Task<bool> SlugExistsAsync(string slug, CancellationToken ct);

    Task<(IReadOnlyList<LessonMaterial> items, int total)> GetPublishedAsync(int page, int pageSize, CancellationToken ct);

    Task SaveAsync(CancellationToken ct);
}
