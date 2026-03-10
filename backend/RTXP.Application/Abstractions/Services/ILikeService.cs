using RTXP.Domain.Enums;

namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// Bəyənmə (Like) funksionallığı
/// </summary>
public interface ILikeService
{
    /// <summary>
    /// Məzmunu bəyənmək
    /// </summary>
    Task<bool> LikeAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default);

    /// <summary>
    /// Bəyənməni geri çəkmək
    /// </summary>
    Task<bool> UnlikeAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default);

    /// <summary>
    /// İstifadəçi məzmunu bəyənib yoxsa yoxlamaq
    /// </summary>
    Task<bool> HasLikedAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default);

    /// <summary>
    /// Məzmunun bəyənmə sayını əldə etmək
    /// </summary>
    Task<int> GetLikeCountAsync(Guid contentId, ContentType contentType, CancellationToken ct = default);

    /// <summary>
    /// İstifadəçinin bütün bəyənmələrini əldə etmək
    /// </summary>
    Task<List<Guid>> GetUserLikesAsync(Guid userId, ContentType? contentType = null, CancellationToken ct = default);
}

