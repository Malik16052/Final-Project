using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.Entities;

public class Article
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Title { get; set; } = default!;
    public string Slug { get; set; } = default!;
    public string Content { get; set; } = default!;
    public string? Excerpt { get; set; }
    public string? ImageUrl { get; set; }
    public string? VideoUrl { get; set; }

    public Guid? AuthorId { get; set; }
    public User? Author { get; set; }
    
    public Guid? CategoryId { get; set; }
    public Category? Category { get; set; }

    public bool IsPublished { get; set; }
    public int Views { get; set; } = 0;

    public int Downloads { get; set; } = 0;


    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? PublishedAt { get; set; }
    public DateTimeOffset? DeletedAt { get; set; }

    public ICollection<ArticleMedia> Media { get; set; } = new List<ArticleMedia>();


}
