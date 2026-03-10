using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Users;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.Abstractions.Services;

public interface IUserService
{
    Task<UserMeResponse> GetMeAsync(Guid userId, CancellationToken ct);
    Task<UserMeResponse> UpdateMeAsync(Guid userId, UpdateMeRequest request, CancellationToken ct);
    Task ChangePasswordAsync(Guid userId, ChangePasswordRequest request, CancellationToken ct);
    Task ChangeEmailAsync(Guid userId, ChangeEmailRequest request, CancellationToken ct);

    // Admin actions
    Task<PagedResult<UserProfileResponse>> GetAllUsersAsync(PagedRequest request, string? searchQuery, CancellationToken ct);
    Task<UserProfileResponse> UpdateUserAsync(Guid userId, AdminUpdateUserRequest request, CancellationToken ct);
    Task BlockAsync(Guid userId, CancellationToken ct);
    Task UnblockAsync(Guid userId, CancellationToken ct);
    Task Remove(Guid userId, CancellationToken ct);
}
