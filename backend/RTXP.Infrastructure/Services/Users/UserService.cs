using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Users;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;
using RTXP.Infrastructure.Services.Auth;

namespace RTXP.Infrastructure.Services.Users;

public class UserService : IUserService
{
    private readonly AppDbContext _db;
    private readonly PasswordHasher _hasher;
    private readonly IConfiguration _configuration;

    public UserService(AppDbContext db, PasswordHasher hasher, IConfiguration configuration)
    {
        _db = db;
        _hasher = hasher;
        _configuration = configuration;
    }

    public async Task<UserMeResponse> GetMeAsync(Guid userId, CancellationToken ct)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);

        if (user == null) throw new AppException("User tapılmadı", 404);

        var roleEnum = user.Roles.Count == 0
            ? UserRoles.User
            : user.Roles.Select(r => r.Role).OrderByDescending(r => (int)r).First();

        var roleString = roleEnum.ToString().ToLowerInvariant();

        return new UserMeResponse(
            user.Id,
            user.FullName,
            user.Email,
            user.AvatarUrl,
            user.Bio,
            roleString,
            user.CreatedAt
        );
    }

    public async Task<UserMeResponse> UpdateMeAsync(Guid userId, UpdateMeRequest request, CancellationToken ct)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);

        if (user == null) throw new AppException("User tapılmadı", 404);
        if (user.IsBlocked) throw new AppException("Hesab bloklanıb", 403);

        if (!string.IsNullOrWhiteSpace(request.FullName))
        {
            user.FullName = request.FullName.Trim();
        }

        if (request.AvatarUrl != null)
        {
            user.AvatarUrl = string.IsNullOrWhiteSpace(request.AvatarUrl) ? null : request.AvatarUrl.Trim();
        }

        if (request.Bio != null)
        {
            user.Bio = string.IsNullOrWhiteSpace(request.Bio) ? null : request.Bio.Trim();
        }

        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);

        return await GetMeAsync(userId, ct);
    }

    public async Task ChangePasswordAsync(Guid userId, ChangePasswordRequest request, CancellationToken ct)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);

        if (user == null) throw new AppException("User tapılmadı", 404);
        if (user.IsBlocked) throw new AppException("Hesab bloklanıb", 403);

        // Verify current password
        var isCurrentPasswordValid = _hasher.VerifyPassword(request.CurrentPassword, user.PasswordHash);
        if (!isCurrentPasswordValid)
        {
            throw new AppException("Cari şifrə yanlışdır", 400);
        }

        // Update password
        user.PasswordHash = _hasher.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    public async Task ChangeEmailAsync(Guid userId, ChangeEmailRequest request, CancellationToken ct)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);

        if (user == null) throw new AppException("User tapılmadı", 404);
        if (user.IsBlocked) throw new AppException("Hesab bloklanıb", 403);

        // Verify current password
        var isCurrentPasswordValid = _hasher.VerifyPassword(request.CurrentPassword, user.PasswordHash);
        if (!isCurrentPasswordValid)
        {
            throw new AppException("Cari şifrə yanlışdır", 400);
        }

        // Normalize new email
        var newEmail = request.NewEmail.Trim().ToLowerInvariant();

        // Validate email domain (if configured)
        ValidateEmailDomain(newEmail);

        // Check if new email is already taken
        var emailExists = await _db.Users
            .AnyAsync(u => u.Email == newEmail && u.Id != userId && u.DeletedAt == null, ct);

        if (emailExists)
        {
            throw new AppException("Bu email artıq istifadə olunur", 409);
        }

        // Check if new email is same as current
        if (user.Email == newEmail)
        {
            throw new AppException("Yeni email cari email ilə eynidir", 400);
        }

        // Update email
        user.Email = newEmail;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    private void ValidateEmailDomain(string email)
    {
        var allowed = _configuration.GetSection("Auth:AllowedEmailDomains").GetChildren()
            .Select(x => x.Value?.Trim().ToLowerInvariant())
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .ToHashSet();

        if (allowed.Count == 0) return;

        var at = email.LastIndexOf('@');
        if (at < 0 || at == email.Length - 1) throw new AppException("Email formatı yanlışdır", 400);

        var domain = email[(at + 1)..];
        if (!allowed.Contains(domain))
            throw new AppException($"Bu email domain icazəli deyil: {domain}", 400);
    }

    public async Task<UserProfileResponse> UpdateUserAsync(Guid userId, AdminUpdateUserRequest request, CancellationToken ct)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Id == userId, ct);

        if (user == null) throw new AppException("User tapılmadı", 404);

        if (!string.IsNullOrWhiteSpace(request.FullName))
        {
            user.FullName = request.FullName.Trim();
        }

        if (request.IsBlocked.HasValue)
        {
            user.IsBlocked = request.IsBlocked.Value;
        }

        if (request.Role.HasValue)
        {
            // Remove all existing roles
            var existingRoles = await _db.UserRoles.Where(r => r.UserId == userId).ToListAsync(ct);
            _db.UserRoles.RemoveRange(existingRoles);

            // Add new role
            var newRole = new Domain.Entities.UserRole
            {
                UserId = user.Id,
                Role = request.Role.Value
            };
            _db.UserRoles.Add(newRole);
        }

        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);

        // Reload to get updated roles
        await _db.Entry(user).Collection(u => u.Roles).LoadAsync(ct);

        var roleEnum = user.Roles.Count == 0
            ? UserRoles.User
            : user.Roles.Select(r => r.Role).OrderByDescending(r => (int)r).First();
        var roleString = roleEnum.ToString().ToLowerInvariant();

        return new UserProfileResponse(
            user.Id,
            user.FullName,
            user.Email,
            user.AvatarUrl,
            roleString,
            user.IsBlocked,
            user.CreatedAt
        );
    }

    public async Task BlockAsync(Guid userId, CancellationToken ct)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);
        if (user == null) throw new AppException("User tapılmadı", 404);
        user.IsBlocked = true;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    public async Task UnblockAsync(Guid userId, CancellationToken ct)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);
        if (user == null) throw new AppException("User tapılmadı", 404);
        user.IsBlocked = false;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    public async Task Remove(Guid userId, CancellationToken ct)
    {
        var user = await _db.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Id == userId, ct);

        if (user == null)
            throw new AppException("User tapılmadı", 404);

        if (user.IsBlocked)
            throw new AppException("Hesab bloklanıb", 403);

        // Hard delete - veritabanından tamamilə sil
        _db.Users.Remove(user);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<PagedResult<UserProfileResponse>> GetAllUsersAsync(PagedRequest request, string? searchQuery, CancellationToken ct)
    {
        var query = _db.Users
            .Include(u => u.Roles)
            .AsQueryable();

        // Search filter
        if (!string.IsNullOrWhiteSpace(searchQuery))
        {
            var search = searchQuery.Trim().ToLowerInvariant();
            query = query.Where(u =>
                u.Email.ToLower().Contains(search) ||
                u.FullName.ToLower().Contains(search));
        }

        var total = await query.CountAsync(ct);

        var users = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        var items = users.Select(u =>
        {
            var roleEnum = u.Roles.Count == 0
                ? UserRoles.User
                : u.Roles.Select(r => r.Role).OrderByDescending(r => (int)r).First();
            var roleString = roleEnum.ToString().ToLowerInvariant();

            return new UserProfileResponse(
                u.Id,
                u.FullName,
                u.Email,
                u.AvatarUrl,
                roleString,
                u.IsBlocked,
                u.CreatedAt
            );
        }).ToList();

        return new PagedResult<UserProfileResponse>(
            items,
            total,
            request.Page,
            request.PageSize
        );
    }
}


