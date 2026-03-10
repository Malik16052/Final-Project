using RTXP.Domain.Entities;

namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// Kateqoriya idarəetməsi
/// </summary>
public interface ICategoryService
{
    /// <summary>
    /// Yeni kateqoriya yaratmaq
    /// </summary>
    Task<Category> CreateAsync(string name, string? description = null, CancellationToken ct = default);

    /// <summary>
    /// Kateqoriyanı yeniləmək
    /// </summary>
    Task<Category> UpdateAsync(Guid categoryId, string name, string? description = null, CancellationToken ct = default);

    /// <summary>
    /// Kateqoriyanı silmək
    /// </summary>
    Task<bool> DeleteAsync(Guid categoryId, CancellationToken ct = default);

    /// <summary>
    /// ID-yə görə kateqoriya əldə etmək
    /// </summary>
    Task<Category?> GetByIdAsync(Guid categoryId, CancellationToken ct = default);

    /// <summary>
    /// Slug-a görə kateqoriya əldə etmək
    /// </summary>
    Task<Category?> GetBySlugAsync(string slug, CancellationToken ct = default);

    /// <summary>
    /// Bütün kateqoriyaları əldə etmək
    /// </summary>
    Task<List<Category>> GetAllAsync(CancellationToken ct = default);

    /// <summary>
    /// Aktiv kateqoriyaları əldə etmək
    /// </summary>
    Task<List<Category>> GetActiveAsync(CancellationToken ct = default);
}

