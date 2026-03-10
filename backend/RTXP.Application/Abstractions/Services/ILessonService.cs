using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Lessons;

namespace RTXP.Application.Abstractions.Services;

public interface ILessonService
{
    Task<LessonResponse> CreateAsync(Guid authorId, ContentCreateRequest request, CancellationToken ct);
    Task<LessonResponse> UpdateAsync(Guid authorId, Guid lessonId, ContentUpdateRequest request, CancellationToken ct);

    Task<LessonResponse> GetBySlugAsync(string slug, CancellationToken ct);
    Task<PagedResult<LessonResponse>> GetPublishedAsync(PagedRequest request, CancellationToken ct);
    Task<PagedResult<LessonResponse>> GetByAuthorAsync(Guid authorId, PagedRequest request, CancellationToken ct);
    Task<PagedResult<LessonResponse>> GetAllAsync(PagedRequest request, CancellationToken ct);

    Task PublishAsync(Guid actorId, Guid lessonId, bool isPublished, CancellationToken ct);
    Task DeleteAsync(Guid actorId, Guid lessonId, CancellationToken ct);
}


