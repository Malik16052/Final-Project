using RTXP.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Repositories;

public interface ICategoryRepository
{
    Task<Category?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<Category?> GetBySlugAsync(string slug, CancellationToken ct);

    Task<(IReadOnlyList<Category> items, int total)> GetAllAsync(int page, int pageSize, CancellationToken ct);

    Task AddAsync(Category category, CancellationToken ct);
    Task SaveAsync(CancellationToken ct);
}
