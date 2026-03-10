using RTXP.Domain.Entities;

namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// JWT Token generation və validation service
/// </summary>
public interface ITokenService
{
    /// <summary>
    /// User üçün JWT token yaradır
    /// </summary>
    string GenerateAccessToken(User user);

    /// <summary>
    /// Refresh token yaradır
    /// </summary>
    string GenerateRefreshToken();

    /// <summary>
    /// Token-dən UserId çıxarır
    /// </summary>
    Guid? GetUserIdFromToken(string token);

    /// <summary>
    /// Token-i validate edir
    /// </summary>
    bool ValidateToken(string token);
}

