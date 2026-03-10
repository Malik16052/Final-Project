using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Repositories;

public interface ICommentRepository
{
    Task AddAsync(Comment comment, CancellationToken ct);

    Task<Comment?> GetByIdAsync(Guid id, CancellationToken ct);

    Task<(IReadOnlyList<Comment> items, int total)> GetForContentAsync(
        ContentType contentType,
        Guid contentId,
        int page,
        int pageSize,
        CancellationToken ct);

    Task SaveAsync(CancellationToken ct);
}
