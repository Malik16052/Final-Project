using Microsoft.EntityFrameworkCore;
using RTXP.Domain.Entities;

namespace RTXP.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<AuthorRequest> AuthorRequests => Set<AuthorRequest>();

    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Article> Articles => Set<Article>();
    public DbSet<News> News => Set<News>();
    public DbSet<LessonMaterial> LessonMaterials => Set<LessonMaterial>();

    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<Like> Likes => Set<Like>();
    public DbSet<Favorite> Favorites => Set<Favorite>();

    public DbSet<Media> Media => Set<Media>();
    public DbSet<ArticleMedia> ArticleMedia => Set<ArticleMedia>();
    public DbSet<NewsMedia> NewsMedia => Set<NewsMedia>();
    public DbSet<LessonMaterialMedia> LessonMaterialMedia => Set<LessonMaterialMedia>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.FullName).IsRequired().HasMaxLength(200);
            entity.Property(x => x.Email).IsRequired().HasMaxLength(200);
            entity.Property(x => x.PasswordHash).IsRequired();
            entity.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasOne(x => x.User)
                .WithMany(u => u.Roles)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AuthorRequest>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.HasOne(x => x.User)
                .WithMany(u => u.AuthorRequests)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.Reviewer)
                .WithMany()
                .HasForeignKey(x => x.ReviewedBy)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).IsRequired().HasMaxLength(150);
            entity.Property(x => x.Slug).IsRequired().HasMaxLength(200);
            entity.HasIndex(x => x.Slug).IsUnique();
        });

        modelBuilder.Entity<Article>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).IsRequired().HasMaxLength(250);
            entity.Property(x => x.Slug).IsRequired().HasMaxLength(300);
            entity.HasIndex(x => x.Slug).IsUnique();

            entity.HasOne(x => x.Author)
                .WithMany(u => u.Articles)
                .HasForeignKey(x => x.AuthorId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(x => x.Category)
                .WithMany(c => c.Articles)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<News>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).IsRequired().HasMaxLength(250);
            entity.Property(x => x.Slug).IsRequired().HasMaxLength(300);
            entity.HasIndex(x => x.Slug).IsUnique();

            entity.HasOne(x => x.Author)
                .WithMany(u => u.News)
                .HasForeignKey(x => x.AuthorId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(x => x.Category)
                .WithMany(c => c.News)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<LessonMaterial>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).IsRequired().HasMaxLength(250);
            entity.Property(x => x.Slug).IsRequired().HasMaxLength(300);
            entity.HasIndex(x => x.Slug).IsUnique();

            entity.HasOne(x => x.User)
                .WithMany(u => u.Lessons)
                .HasForeignKey(x => x.AuthorId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(x => x.Category)
                .WithMany(c => c.Lessons)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Comment>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.HasOne(x => x.User)
                .WithMany(u => u.Comments)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Parent)
                .WithMany(p => p.Replies)
                .HasForeignKey(x => x.ParentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Like>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.UserId, x.ContentType, x.ContentId }).IsUnique();
        });

        modelBuilder.Entity<Favorite>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasIndex(x => new { x.UserId, x.ContentType, x.ContentId }).IsUnique();
        });

        modelBuilder.Entity<Media>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Url).IsRequired().HasMaxLength(2000);
            entity.Property(x => x.MimeType).IsRequired().HasMaxLength(100);
            entity.Property(x => x.OriginalFileName).IsRequired().HasMaxLength(500);

            entity.HasOne(x => x.UploadedByUser)
                .WithMany()
                .HasForeignKey(x => x.UploadedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ArticleMedia>(entity =>
        {
            entity.HasKey(x => new { x.ArticleId, x.MediaId });
        });

        modelBuilder.Entity<NewsMedia>(entity =>
        {
            entity.HasKey(x => new { x.NewsId, x.MediaId });
        });

        modelBuilder.Entity<LessonMaterialMedia>(entity =>
        {
            entity.HasKey(x => new { x.LessonMaterialId, x.MediaId });
        });
    }
}


