using RTXP.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Repositories;

public interface IMediaRepository
{
    Task AddAsync(Media media, CancellationToken ct);
    Task<Media?> GetByIdAsync(Guid id, CancellationToken ct);

    Task<(IReadOnlyList<Media> items, int total)> GetByUserAsync(Guid userId, int page, int pageSize, CancellationToken ct);

    Task SaveAsync(CancellationToken ct);
}
