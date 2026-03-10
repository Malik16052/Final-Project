using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace RTXP.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddAutoMapper(typeof(DependencyInjection).Assembly);
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly);

        // Application Services - Business Logic
        // Bu servislər Application/Features qovluğunda implement olunacaq
        
        // Auth & Identity Services
        // services.AddScoped<IAuthService, AuthService>();
        // services.AddScoped<ITokenService, TokenService>();
        
        // User Management Services
        // services.AddScoped<IUserService, UserService>();
        // services.AddScoped<IAuthorRequestService, AuthorRequestService>();
        
        // Content Services
        // services.AddScoped<IArticleService, ArticleService>();
        // services.AddScoped<INewsService, NewsService>();
        // services.AddScoped<ILessonService, LessonService>();
        
        // Interaction Services
        // services.AddScoped<ICommentService, CommentService>();
        // services.AddScoped<ILikeService, LikeService>();
        // services.AddScoped<IFavoriteService, FavoriteService>();
        
        // Category Services
        // services.AddScoped<ICategoryService, CategoryService>();
        
        // Utility Services
        // services.AddScoped<ISlugService, SlugService>();
        
        // NOTE: Infrastructure servislər (IMediaService, IEmailService, etc.)
        // Infrastructure/DependencyInjection.cs-də qeydiyyatdan keçəcək

        return services;
    }
}

