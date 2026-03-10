using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Application.DTOs.Authors;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;

namespace RTXP.Infrastructure.Services.Business;

public class AuthorRequestService : IAuthorRequestService
{
    private readonly AppDbContext _db;
    private readonly IEmailService _email;
    private readonly IConfiguration _configuration;

    public AuthorRequestService(AppDbContext db, IEmailService email, IConfiguration configuration)
    {
        _db = db;
        _email = email;
        _configuration = configuration;
    }

    public async Task<AuthorRequestResponse> ApplyAsync(Guid userId, AuthorApplyRequest request, CancellationToken ct = default)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId && u.DeletedAt == null, ct);
        if (user == null) throw new AppException("User tapılmadı", 404);

        var existing = await _db.AuthorRequests
            .Where(a => a.UserId == userId && a.DeletedAt == null)
            .OrderByDescending(a => a.CreatedAt)
            .FirstOrDefaultAsync(ct);

        if (existing != null && existing.Status == ContentStatus.Pending)
            throw new AppException("Sizin artıq pending müraciətiniz var", 409);

        var entity = new AuthorRequest
        {
            UserId = userId,
            User = user,
            Motivation = request.Reason,
            Experience = request.Experience,
            PortfolioUrl = request.PortfolioUrl,
            Status = ContentStatus.Pending,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        };

        _db.AuthorRequests.Add(entity);
        await _db.SaveChangesAsync(ct);

        // email user + notify admins (fire-and-forget – failures must not break the request)
        _ = Task.Run(async () =>
        {
            try { await _email.SendAuthorRequestSubmittedAsync(user.Email, user.FullName, ct); }
            catch (Exception ex) { Console.WriteLine($"Email (submitted) failed: {ex.Message}"); }

            try
            {
                var admins = GetAdminEmails();
                if (admins.Count > 0)
                    await _email.SendNewAuthorRequestNotificationAsync(admins, user.FullName, ct);
            }
            catch (Exception ex) { Console.WriteLine($"Email (admin notify) failed: {ex.Message}"); }
        });

        return ToResponse(entity, user, null);
    }

    public async Task<AuthorRequestResponse?> GetMyRequestAsync(Guid userId, CancellationToken ct = default)
    {
        var entity = await _db.AuthorRequests
            .Include(a => a.User)
            .Include(a => a.Reviewer)
            .OrderByDescending(a => a.CreatedAt)
            .FirstOrDefaultAsync(a => a.UserId == userId && a.DeletedAt == null, ct);

        if (entity == null) return null;
        return ToResponse(entity, entity.User, entity.Reviewer);
    }

    public async Task<PagedResult<AuthorRequestResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default)
    {
        var query = _db.AuthorRequests
            .Include(a => a.User)
            .Include(a => a.Reviewer)
            .Where(a => a.DeletedAt == null)
            .OrderByDescending(a => a.CreatedAt);

        var total = await query.CountAsync(ct);
        var items = await query.Skip(request.Skip).Take(request.PageSize).ToListAsync(ct);

        var mapped = items.Select(a => ToResponse(a, a.User, a.Reviewer)).ToList();
        return new PagedResult<AuthorRequestResponse>(mapped, total, request.Page, request.PageSize);
    }

    public async Task<AuthorRequestResponse> ApproveAsync(Guid requestId, Guid reviewerId, CancellationToken ct = default)
    {
        var entity = await _db.AuthorRequests
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.Id == requestId && a.DeletedAt == null, ct);

        if (entity == null) throw new AppException("Müraciət tapılmadı", 404);

        entity.Status = ContentStatus.Approved;
        entity.ReviewedBy = reviewerId;
        entity.ReviewedAt = DateTimeOffset.UtcNow;
        entity.UpdatedAt = DateTimeOffset.UtcNow;

        // add Author role to user
        var hasAuthor = await _db.UserRoles.AnyAsync(r => r.UserId == entity.UserId && r.Role == UserRoles.Author, ct);
        if (!hasAuthor)
        {
            _db.UserRoles.Add(new UserRole { UserId = entity.UserId, Role = UserRoles.Author });
        }

        await _db.SaveChangesAsync(ct);

        _ = Task.Run(async () =>
        {
            try { await _email.SendAuthorRequestApprovedAsync(entity.User.Email, entity.User.FullName, ct); }
            catch (Exception ex) { Console.WriteLine($"Email (approved) failed: {ex.Message}"); }
        });

        var reviewer = await _db.Users.FirstOrDefaultAsync(u => u.Id == reviewerId, ct);
        return ToResponse(entity, entity.User, reviewer);
    }

    public async Task<AuthorRequestResponse> RejectAsync(Guid requestId, Guid reviewerId, ReviewAuthorRequest request, CancellationToken ct = default)
    {
        var entity = await _db.AuthorRequests
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.Id == requestId && a.DeletedAt == null, ct);

        if (entity == null) throw new AppException("Müraciət tapılmadı", 404);

        entity.Status = ContentStatus.Rejected;
        entity.ReviewedBy = reviewerId;
        entity.ReviewedAt = DateTimeOffset.UtcNow;
        entity.UpdatedAt = DateTimeOffset.UtcNow;

        await _db.SaveChangesAsync(ct);

        _ = Task.Run(async () =>
        {
            try { await _email.SendAuthorRequestRejectedAsync(entity.User.Email, entity.User.FullName, "Rejected", ct); }
            catch (Exception ex) { Console.WriteLine($"Email (rejected) failed: {ex.Message}"); }
        });

        var reviewer = await _db.Users.FirstOrDefaultAsync(u => u.Id == reviewerId, ct);
        return ToResponse(entity, entity.User, reviewer);
    }

    private List<string> GetAdminEmails()
    {
        // Admin:Users is array of objects with Email/Password
        var users = _configuration.GetSection("Admin:Users").GetChildren();
        return users
            .Select(u => u.GetSection("Email").Value)
            .Where(e => !string.IsNullOrWhiteSpace(e))
            .Select(e => e!.Trim())
            .ToList();
    }

    private static AuthorRequestResponse ToResponse(AuthorRequest a, User user, User? reviewer)
    {
        return new AuthorRequestResponse(
            a.Id,
            a.UserId,
            user.Email,
            user.FullName,
            a.Motivation ?? string.Empty,
            a.Experience,
            a.PortfolioUrl,
            a.Status,
            a.ReviewedBy,
            reviewer?.FullName,
            a.CreatedAt,
            a.UpdatedAt,
            a.ReviewedAt
        );
    }
}


