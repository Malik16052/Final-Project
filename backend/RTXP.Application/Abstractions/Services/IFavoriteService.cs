using RTXP.Application.DTOs.Common;
using RTXP.Domain.Enums;

namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// Favoritlər (Sevimlilər) funksionallığı
/// </summary>
public interface IFavoriteService
{
    /// <summary>
    /// Məzmunu favorit-ə əlavə etmək
    /// </summary>
    Task<bool> AddToFavoritesAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default);

    /// <summary>
    /// Məzmunu favoritdən silmək
    /// </summary>
    Task<bool> RemoveFromFavoritesAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default);

    /// <summary>
    /// Məzmun favoritdə var mı yoxlamaq
    /// </summary>
    Task<bool> IsFavoriteAsync(Guid userId, Guid contentId, ContentType contentType, CancellationToken ct = default);

    /// <summary>
    /// İstifadəçinin bütün favoritlərini əldə etmək
    /// </summary>
    Task<PagedResult<object>> GetUserFavoritesAsync(Guid userId, ContentType? contentType, PagedRequest request, CancellationToken ct = default);

    /// <summary>
    /// Məzmunun favorit sayını əldə etmək
    /// </summary>
    Task<int> GetFavoriteCountAsync(Guid contentId, ContentType contentType, CancellationToken ct = default);
}

