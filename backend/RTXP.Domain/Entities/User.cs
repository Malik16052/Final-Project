using RTXP.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Diagnostics.Contracts;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Domain.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string FullName { get; set; } = default!;
    public string Email { get; set; } = default!;
    public string PasswordHash { get; set; } = default!;

    public string? AvatarUrl { get; set; }
    public string? Bio { get; set; }

    public bool IsBlocked { get; set; } = false;

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? DeletedAt { get; set; }


    public ICollection<UserRole> Roles { get; set; } = new List<UserRole>();

    public ICollection<AuthorRequest> AuthorRequests { get; set; } = new List<AuthorRequest>();

    public ICollection<News> News { get; set; } = new List<News>();

    public ICollection<Article> Articles { get; set; } = new List<Article>();

    public ICollection<LessonMaterial> Lessons { get; set; } = new List<LessonMaterial>();
    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
    public ICollection<Like> Likes { get; set; } = new List<Like>();
    public ICollection<Favorite> Favorites { get; set; } = new List<Favorite>();
    

}
