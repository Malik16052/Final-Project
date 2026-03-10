using AutoMapper;
using RTXP.Application.DTOs.Media;
using RTXP.Domain.Entities;

namespace RTXP.Application.Mapping;

public class MediaProfile : Profile
{
    public MediaProfile()
    {
        // Entity -> Response DTO
        CreateMap<Media, MediaResponse>();

        // Upload Request -> Entity (partial - çünki stream ayrıca handle olunur)
        CreateMap<UploadMediaRequest, Media>()
            .ForMember(dest => dest.OriginalFileName, opt => opt.MapFrom(src => src.FileName))
            .ForMember(dest => dest.MimeType, opt => opt.MapFrom(src => src.ContentType))
            .ForMember(dest => dest.SizeBytes, opt => opt.MapFrom(src => src.Size))
            .ForMember(dest => dest.Id, opt => opt.Ignore())
            .ForMember(dest => dest.Url, opt => opt.Ignore())
            .ForMember(dest => dest.Type, opt => opt.Ignore())
            .ForMember(dest => dest.UploadedByUserId, opt => opt.Ignore())
            .ForMember(dest => dest.UploadedByUser, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore());
    }
}

