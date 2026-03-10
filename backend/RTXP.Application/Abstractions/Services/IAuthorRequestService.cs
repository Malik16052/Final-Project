using RTXP.Application.DTOs.Authors;
using RTXP.Application.DTOs.Common;

namespace RTXP.Application.Abstractions.Services;

/// <summary>
/// Müəllif olmaq üçün müraciətlərin idarə edilməsi
/// </summary>
public interface IAuthorRequestService
{
    /// <summary>
    /// Müəllif olmaq üçün müraciət göndərmək
    /// </summary>
    Task<AuthorRequestResponse> ApplyAsync(Guid userId, AuthorApplyRequest request, CancellationToken ct = default);

    /// <summary>
    /// İstifadəçinin müraciətini əldə etmək
    /// </summary>
    Task<AuthorRequestResponse?> GetMyRequestAsync(Guid userId, CancellationToken ct = default);

    /// <summary>
    /// Bütün müraciətləri əldə etmək (Admin)
    /// </summary>
    Task<PagedResult<AuthorRequestResponse>> GetAllAsync(PagedRequest request, CancellationToken ct = default);

    /// <summary>
    /// Müraciəti təsdiqləmək (Admin)
    /// </summary>
    Task<AuthorRequestResponse> ApproveAsync(Guid requestId, Guid reviewerId, CancellationToken ct = default);

    /// <summary>
    /// Müraciəti rədd etmək (Admin)
    /// </summary>
    Task<AuthorRequestResponse> RejectAsync(Guid requestId, Guid reviewerId, ReviewAuthorRequest request, CancellationToken ct = default);
}

