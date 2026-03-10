namespace RTXP.Application.DTOs.Users;

public record UserMeResponse(
    Guid Id,
    string FullName,
    string Email,
    string? AvatarUrl,
    string? Bio,
    string Role,
    DateTimeOffset CreatedAt 
);
