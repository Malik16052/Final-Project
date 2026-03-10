using RTXP.Domain.Enums;

namespace RTXP.Domain.Entities;

public class UserRole
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }
    public User User { get; set; } = default!;

    public UserRoles Role { get; set; } = UserRoles.User;

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}


