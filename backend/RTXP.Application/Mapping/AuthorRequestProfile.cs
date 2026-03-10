using AutoMapper;
using RTXP.Application.DTOs.Authors;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;

namespace RTXP.Application.Mapping;

public class AuthorRequestProfile : Profile
{
    public AuthorRequestProfile()
    {
        // Entity -> Response DTO
        CreateMap<AuthorRequest, AuthorRequestResponse>()
            .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => 
                src.User != null ? src.User.FullName : "Unknown"))
            .ForMember(dest => dest.UserEmail, opt => opt.MapFrom(src => 
                src.User != null ? src.User.Email : "Unknown"))
            .ForMember(dest => dest.ReviewerName, opt => opt.MapFrom(src => 
                src.Reviewer != null ? src.Reviewer.FullName : null));

        // Apply Request -> Entity
        CreateMap<AuthorApplyRequest, AuthorRequest>()
            .ForMember(dest => dest.Motivation, opt => opt.MapFrom(src => src.Reason))
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => ContentStatus.Pending))
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.UserId, opt => opt.Ignore())
            .ForMember(dest => dest.User, opt => opt.Ignore())
            .ForMember(dest => dest.ReviewedBy, opt => opt.Ignore())
            .ForMember(dest => dest.Reviewer, opt => opt.Ignore())
            .ForMember(dest => dest.Reason, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.ReviewedAt, opt => opt.Ignore())
            .ForMember(dest => dest.DeletedAt, opt => opt.Ignore());
    }
}
