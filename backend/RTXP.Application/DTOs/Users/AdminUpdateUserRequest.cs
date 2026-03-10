using RTXP.Domain.Enums;

namespace RTXP.Application.DTOs.Users;

public record AdminUpdateUserRequest(
    string? FullName,
    bool? IsBlocked,
    UserRoles? Role
);
