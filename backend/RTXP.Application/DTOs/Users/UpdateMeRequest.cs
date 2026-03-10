namespace RTXP.Application.DTOs.Users;

public record UpdateMeRequest(
    string? FullName,
    string? AvatarUrl,
    string? Bio
);

