using RTXP.Application.DTOs.Media;
using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application.DTOs.Lessons;

public record LessonResponse(
    Guid Id,
    string Title,
    string Slug,
    string Content,
    string? Excerpt,
    string? CoverImageUrl,
    bool IsPublished,
    ContentStatus Status,
    Guid? AuthorId,
    string AuthorName,
    Guid? CategoryId,
    string? CategoryName,
    string? Duration,
    string? VideoUrl,
    string? Type,
    int Views,
    DateTimeOffset CreatedAt,
    List<Guid>? MediaIds = null,
    List<MediaResponse>? Media = null
);
