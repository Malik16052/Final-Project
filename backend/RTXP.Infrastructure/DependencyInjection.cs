using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using RTXP.Application.Abstractions.Repositories;
using RTXP.Application.Abstractions.Services;
using RTXP.Infrastructure.Persistence.Configuration;
using RTXP.Infrastructure.Repositories;
using RTXP.Infrastructure.Services;
using RTXP.Infrastructure.Services.Auth;
using RTXP.Infrastructure.Services.Business;
using RTXP.Infrastructure.Services.Content;
using RTXP.Infrastructure.Services.Interactions;
using RTXP.Infrastructure.Services.Utility;
using RTXP.Infrastructure.Services.Search;
using Amazon;

namespace RTXP.Infrastructure;

/// <summary>
/// Infrastructure layer dependency injection configuration
/// Database, External Services, Repository implementations
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // Database Configuration
        services.AddDbContext<Persistence.AppDbContext>(options =>
            options.UseSqlServer(
                configuration.GetConnectionString("RTXP"),
                b => b.MigrationsAssembly(typeof(DependencyInjection).Assembly.FullName)));

        // AWS S3 Settings + Client (auto‑detect bucket region to avoid PermanentRedirect)
        // Try "AWS" first, then fallback to "Aws" for compatibility
        var awsSection = configuration.GetSection("AWS");
        if (!awsSection.Exists() || !awsSection.GetChildren().Any())
        {
            awsSection = configuration.GetSection("Aws");
        }

        services.Configure<AwsS3Settings>(awsSection);
        var awsSettings = awsSection.Get<AwsS3Settings>();
        if (awsSettings is not null &&
            !string.IsNullOrWhiteSpace(awsSettings.AccessKey) &&
            !string.IsNullOrWhiteSpace(awsSettings.SecretKey) &&
            !string.IsNullOrWhiteSpace(awsSettings.BucketName) &&
            !string.IsNullOrWhiteSpace(awsSettings.Region))
        {
            var credentials = new BasicAWSCredentials(awsSettings.AccessKey, awsSettings.SecretKey);
            // Use configured region directly - no detection needed
            var region = awsSettings.Region ?? "eu-north-1";

            var s3Config = new AmazonS3Config
            {
                RegionEndpoint = Amazon.RegionEndpoint.GetBySystemName(region),
                ForcePathStyle = false,
                UseHttp = false
            };

            services.AddSingleton<IAmazonS3>(new AmazonS3Client(credentials, s3Config));
        }
        else
        {
            services.AddSingleton<IAmazonS3>((IAmazonS3)null!);
        }

        // New S3 storage abstraction (used by simplified S3 controller or other services)
        services.Configure<Storage.AwsSettings>(configuration.GetSection("Aws"));
        services.AddScoped<Storage.IS3StorageService, Storage.S3StorageService>();

        // Repository Implementations
        // services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
        // services.AddScoped<IArticleRepository, ArticleRepository>();
        // services.AddScoped<INewsRepository, NewsRepository>();
        // services.AddScoped<IUserRepository, UserRepository>();

        // Email Configuration + Service
        services.Configure<Configuration.EmailSettings>(configuration.GetSection("Email"));
        services.AddScoped<IEmailService, Services.Email.EmailService>();

        // Repositories
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IArticleRepository, ArticleRepository>();
        services.AddScoped<INewsRepository, NewsRepository>();
        services.AddScoped<ILessonRepository, LessonRepository>();
        services.AddScoped<ICommentRepository, CommentRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<IMediaRepository, MediaRepository>();

        // Auth helpers
        services.AddSingleton<PasswordHasher>();
        services.AddScoped<ITokenService, JwtTokenService>();

        // Infrastructure (media)
        services.AddScoped<IMediaService, MediaService>();

        // Business services (your DI list)
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserService, Services.Users.UserService>();
        services.AddScoped<IArticleService, ArticleService>();
        services.AddScoped<INewsService, NewsService>();
        services.AddScoped<ILessonService, LessonService>();
        services.AddScoped<ICommentService, CommentService>();
        services.AddScoped<ILikeService, LikeService>();
        services.AddScoped<IFavoriteService, FavoriteService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<IAuthorRequestService, AuthorRequestService>();
        services.AddScoped<ISlugService, SlugService>();
        services.AddScoped<ISearchService, SearchService>();

        // Identity & Authentication (əgər lazımsa)
        // services.AddIdentity<User, Role>()
        //     .AddEntityFrameworkStores<RtxpDbContext>()
        //     .AddDefaultTokenProviders();

        return services;
    }
}

