using RTXP.Application.DTOs.Media;

namespace RTXP.Application.Abstractions.Services;

public interface IMediaService
{
    Task<MediaResponse?> GetByIdAsync(Guid mediaId);
    Task<string> GetPresignedUrlAsync(string s3Key, int expirationMinutes = 60);
    Task<string> GetPresignedUrlByMediaIdAsync(Guid mediaId, int expirationMinutes = 60);
    Task<UploadMediaResponse> UploadAsync(Stream fileStream, UploadMediaRequest request, Guid userId);
    Task<bool> DeleteAsync(Guid mediaId);   
}


