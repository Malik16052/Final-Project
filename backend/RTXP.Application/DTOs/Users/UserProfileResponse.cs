namespace RTXP.Application.DTOs.Users;

public record UserProfileResponse(
    Guid Id,
    string FullName,
    string Email,
    string? AvatarUrl,
    string Role,
    bool IsBlocked,
    DateTimeOffset CreatedAt
);

