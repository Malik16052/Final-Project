using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Domain.Entities;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Repositories;

public class UserRepository : BaseRepository<User>, IUserRepository
{
    public UserRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<User?> GetByEmailAsync(string email, CancellationToken ct = default)
    {
        return await DbSet
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Email == email && u.DeletedAt == null, ct);
    }

    public async Task<User?> GetByIdWithRolesAsync(Guid userId, CancellationToken ct = default)
    {
        return await DbSet
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);
    }

    public async Task<bool> ExistsAsync(string email, CancellationToken ct = default)
    {
        return await DbSet.AnyAsync(u => u.Email == email && u.DeletedAt == null, ct);
    }

    public async Task<List<User>> GetActiveUsersAsync(CancellationToken ct = default)
    {
        return await DbSet
            .Where(u => !u.IsBlocked && u.DeletedAt == null)
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync(ct);
    }

    public async Task<List<User>> GetBlockedUsersAsync(CancellationToken ct = default)
    {
        return await DbSet
            .Where(u => u.IsBlocked && u.DeletedAt == null)
            .OrderByDescending(u => u.UpdatedAt)
            .ToListAsync(ct);
    }
}

