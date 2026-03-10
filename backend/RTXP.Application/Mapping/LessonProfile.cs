using AutoMapper;
using RTXP.Application.DTOs.Lessons;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;

namespace RTXP.Application.Mapping;

public class LessonProfile : Profile
{
    public LessonProfile()
    {
        // Entity -> Response DTO
        CreateMap<LessonMaterial, LessonResponse>()
            .ForMember(dest => dest.Content, opt => opt.MapFrom(src => src.Description))
            .ForMember(dest => dest.CoverImageUrl, opt => opt.MapFrom(src => src.ImageUrl))
            .ForMember(dest => dest.AuthorName, opt => opt.MapFrom(src => 
                src.User != null ? src.User.FullName : src.Instructor))
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => 
                src.IsPublished ? ContentStatus.Published : ContentStatus.Draft));

        // Create Request -> Entity
        CreateMap<CreateLessonRequest, LessonMaterial>()
            .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Content))
            .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src => src.CoverImageUrl))
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.Slug, opt => opt.Ignore())
            .ForMember(dest => dest.Content, opt => opt.Ignore())
            .ForMember(dest => dest.Instructor, opt => opt.MapFrom(src => "Default Instructor"))
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => "Lesson"))
            .ForMember(dest => dest.IsPublished, opt => opt.MapFrom(src => false))
            .ForMember(dest => dest.Views, opt => opt.MapFrom(src => 0))
            .ForMember(dest => dest.Downloads, opt => opt.MapFrom(src => 0))
            .ForMember(dest => dest.Lessons, opt => opt.MapFrom(src => 0))
            .ForMember(dest => dest.Duration, opt => opt.Ignore())
            .ForMember(dest => dest.VideoUrl, opt => opt.Ignore())
            .ForMember(dest => dest.CategoryId, opt => opt.Ignore())
            .ForMember(dest => dest.Category, opt => opt.Ignore())
            .ForMember(dest => dest.AuthorId, opt => opt.Ignore())
            .ForMember(dest => dest.User, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.PublishedAt, opt => opt.Ignore())
            .ForMember(dest => dest.DeletedAt, opt => opt.Ignore())
            .ForMember(dest => dest.Media, opt => opt.Ignore());

        // Update Request -> Entity
        CreateMap<UpdateLessonRequest, LessonMaterial>()
            .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Content))
            .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src => src.CoverImageUrl))
            .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(src => DateTimeOffset.UtcNow))
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.Slug, opt => opt.Ignore())
            .ForMember(dest => dest.Content, opt => opt.Ignore())
            .ForMember(dest => dest.Instructor, opt => opt.Ignore())
            .ForMember(dest => dest.Type, opt => opt.Ignore())
            .ForMember(dest => dest.IsPublished, opt => opt.Ignore())
            .ForMember(dest => dest.Views, opt => opt.Ignore())
            .ForMember(dest => dest.Downloads, opt => opt.Ignore())
            .ForMember(dest => dest.Lessons, opt => opt.Ignore())
            .ForMember(dest => dest.Duration, opt => opt.Ignore())
            .ForMember(dest => dest.VideoUrl, opt => opt.Ignore())
            .ForMember(dest => dest.CategoryId, opt => opt.Ignore())
            .ForMember(dest => dest.Category, opt => opt.Ignore())
            .ForMember(dest => dest.AuthorId, opt => opt.Ignore())
            .ForMember(dest => dest.User, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.PublishedAt, opt => opt.Ignore())
            .ForMember(dest => dest.DeletedAt, opt => opt.Ignore())
            .ForMember(dest => dest.Media, opt => opt.Ignore());
    }
}
