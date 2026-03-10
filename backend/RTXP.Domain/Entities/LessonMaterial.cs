using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.Entities;

public class LessonMaterial
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = default!;

    public string Slug { get; set; } = default!;
    public string Description { get; set; } = default!;
    public string? Content { get; set; }

    public string Instructor { get; set; } = default!;
    public string Type { get; set; } = default!;

    public Guid? CategoryId { get; set; }
    public Category? Category { get; set; }

    public int? Lessons { get; set; } = 0;
    public string? Duration { get; set; }
    public string? ImageUrl { get; set; }
    public string? VideoUrl { get; set; }
    public Guid? AuthorId { get; set; }
    public User? User { get; set; }

    public bool IsPublished { get; set; } = false;
    public int Views { get; set; } = 0;
    public int Downloads { get; set; } = 0;

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? PublishedAt { get; set; }
    public DateTimeOffset? DeletedAt { get; set; }

    public ICollection<LessonMaterialMedia> Media { get; set; } = new List<LessonMaterialMedia>();


}
