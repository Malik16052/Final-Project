namespace RTXP.Application.DTOs.Lessons;

public record CreateLessonRequest(
    string Title,
    string Content,
    string? Excerpt,
    string? CoverImageUrl,
    Guid? CategoryId,
    string? Duration,
    string? VideoUrl,
    string? Type,
    List<Guid>? MediaIds
);

