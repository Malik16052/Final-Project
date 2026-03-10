namespace RTXP.Application.DTOs.Users;

public record UpdateUserRequest(
    string? FullName,
    bool? IsBlocked,
    string? Role
);

