using AutoMapper;
using RTXP.Application.DTOs.Users;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;

namespace RTXP.Application.Mapping;

public class UserProfile : Profile
{
    public UserProfile()
    {
        // Entity -> Response DTO
        CreateMap<User, UserMeResponse>()
            .ForMember(dest => dest.Role, opt => opt.MapFrom(src => GetRoleString(src)));

        // Update Request -> Entity (partial update)
        CreateMap<UpdateMeRequest, User>()
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTimeOffset.UtcNow))
            .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

        // Admin Update Request -> Entity
        CreateMap<AdminUpdateUserRequest, User>()
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTimeOffset.UtcNow))
            .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
    }

    private static string GetRoleString(User user)
    {
        var roleEnum = user.Roles.Any()
            ? user.Roles.OrderByDescending(r => (int)r.Role).First().Role
            : UserRoles.User;
        return roleEnum.ToString().ToLowerInvariant();
    }
}
