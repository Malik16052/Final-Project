using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.Common.Exceptions;
using RTXP.Application.DTOs.Auth;
using RTXP.Application.DTOs.Users;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Persistence;
using RTXP.Infrastructure.Services.Auth;

namespace RTXP.Infrastructure.Services.Business;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IUserRepository _users;
    private readonly PasswordHasher _hasher;
    private readonly ITokenService _tokenService;
    private readonly IConfiguration _configuration;

    public AuthService(
        AppDbContext db,
        IUserRepository users,
        PasswordHasher hasher,
        ITokenService tokenService,
        IConfiguration configuration)
    {
        _db = db;
        _users = users;
        _hasher = hasher;
        _tokenService = tokenService;
        _configuration = configuration;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        ValidateEmailDomain(email);

        var exists = await _users.GetByEmailAsync(email, ct);
        if (exists != null) throw new AppException("Email artıq istifadə olunur", 409);

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            PasswordHash = _hasher.HashPassword(request.Password),
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow,
            IsBlocked = false
        };

        user.Roles.Add(new UserRole { Role = UserRoles.User, UserId = user.Id });

        await _users.AddAsync(user, ct);
        await _users.SaveAsync(ct);

        // reload roles to be safe
        await _db.Entry(user).Collection(u => u.Roles).LoadAsync(ct);

        return BuildAuthResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _db.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Email == email && u.DeletedAt == null, ct);

        if (user == null) throw new AppException("Email və ya şifrə yanlışdır", 401);
        if (user.IsBlocked) throw new AppException("Hesab bloklanıb", 403);

        var ok = _hasher.VerifyPassword(request.Password, user.PasswordHash);
        if (!ok) throw new AppException("Email və ya şifrə yanlışdır", 401);

        return BuildAuthResponse(user);
    }

    private AuthResponse BuildAuthResponse(User user)
    {
        var token = _tokenService.GenerateAccessToken(user);

        var roleEnum = user.Roles.Count == 0
            ? UserRoles.User
            : user.Roles.Select(r => r.Role).OrderByDescending(r => (int)r).First();

        var roleString = roleEnum.ToString().ToLowerInvariant();

        var me = new UserMeResponse(
            user.Id,
            user.FullName,
            user.Email,
            user.AvatarUrl,
            user.Bio,
            roleString,
            user.CreatedAt
        );

        var expMinutes = int.TryParse(_configuration["Jwt:ExpirationMinutes"], out var m) ? m : 60;
        return new AuthResponse(token, me, DateTimeOffset.UtcNow.AddMinutes(expMinutes));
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
}


