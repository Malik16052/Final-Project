namespace RTXP.Application.DTOs.Users;

public record ChangePasswordRequest(
    string CurrentPassword,
    string NewPassword
);

