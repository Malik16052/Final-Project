using RTXP.Domain.Entities;

namespace RTXP.Application.Abstractions.Repositories;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<User?> GetByEmailAsync(string email, CancellationToken ct);

    Task AddAsync(User user, CancellationToken ct);
    Task SaveAsync(CancellationToken ct);
}
