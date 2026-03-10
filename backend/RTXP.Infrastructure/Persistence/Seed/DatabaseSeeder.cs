using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using RTXP.Domain.Entities;
using RTXP.Domain.Enums;
using RTXP.Infrastructure.Services.Auth;
using RTXP.Application.Abstractions.Services;

namespace RTXP.Infrastructure.Persistence.Seed;

public class DatabaseSeeder
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _configuration;
    private readonly PasswordHasher _hasher;
    private readonly ILogger<DatabaseSeeder> _logger;
    private readonly ISlugService _slugService;

    public DatabaseSeeder(
        AppDbContext db,
        IConfiguration configuration,
        PasswordHasher hasher,
        ILogger<DatabaseSeeder> logger,
        ISlugService slugService)
    {
        _db = db;
        _configuration = configuration;
        _hasher = hasher;
        _logger = logger;
        _slugService = slugService;
    }

    public async Task SeedAsync(CancellationToken ct = default)
    {
        try
        {
            await SeedAdminUsersAsync(ct);
            await SeedCategoriesAsync(ct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error seeding database");
            throw;
        }
    }

    private async Task SeedAdminUsersAsync(CancellationToken ct)
    {
        var adminUsers = _configuration.GetSection("Admin:Users").GetChildren();
        if (adminUsers == null || !adminUsers.Any())
        {
            _logger.LogWarning("No admin users found in appsettings.json");
            return;
        }

        foreach (var adminConfig in adminUsers)
        {
            var email = adminConfig["Email"]?.Trim().ToLowerInvariant();
            var password = adminConfig["Password"];

            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            {
                _logger.LogWarning("Skipping admin user with missing email or password");
                continue;
            }

            // Check if user already exists
            var existingUser = await _db.Users
                .Include(u => u.Roles)
                .FirstOrDefaultAsync(u => u.Email == email, ct);

            if (existingUser != null)
            {
                // User exists - check if they have Admin role, if not add it
                var hasAdminRole = existingUser.Roles.Any(r => r.Role == UserRoles.Admin);
                if (!hasAdminRole)
                {
                    existingUser.Roles.Add(new UserRole
                    {
                        UserId = existingUser.Id,
                        Role = UserRoles.Admin,
                        CreatedAt = DateTimeOffset.UtcNow
                    });
                    _logger.LogInformation("Added Admin role to existing user: {Email}", email);
                }
                else
                {
                    _logger.LogDebug("Admin user already exists: {Email}", email);
                }
            }
            else
            {
                // Create new admin user
                var adminUser = new User
                {
                    Id = Guid.NewGuid(),
                    Email = email,
                    FullName = email.Split('@')[0], // Use email prefix as name
                    PasswordHash = _hasher.HashPassword(password),
                    IsBlocked = false,
                    CreatedAt = DateTimeOffset.UtcNow,
                    UpdatedAt = DateTimeOffset.UtcNow
                };

                adminUser.Roles.Add(new UserRole
                {
                    Id = Guid.NewGuid(),
                    UserId = adminUser.Id,
                    Role = UserRoles.Admin,
                    CreatedAt = DateTimeOffset.UtcNow
                });

                _db.Users.Add(adminUser);
                _logger.LogInformation("Created admin user: {Email}", email);
            }
        }

        await _db.SaveChangesAsync(ct);
        _logger.LogInformation("Admin users seeded successfully");
    }

    private async Task SeedCategoriesAsync(CancellationToken ct)
    {
        var defaultCategories = new[]
        {
            "Ümumi",
            "Texnologiya",
            "Elm",
            "Təhsil",
            "İdman",
            "Səhiyyə",
            "İqtisadiyyat",
            "Proqramlaşdırma",
            "Dizayn",
            "Biznes"
        };

        foreach (var categoryName in defaultCategories)
        {
            var slug = _slugService.GenerateSlug(categoryName);
            var existing = await _db.Categories
                .FirstOrDefaultAsync(c => c.Slug == slug && c.DeletedAt == null, ct);

            if (existing == null)
            {
                var category = new Category
                {
                    Id = Guid.NewGuid(),
                    Name = categoryName,
                    Slug = slug,
                    IsActive = true,
                    CreatedAt = DateTimeOffset.UtcNow,
                    UpdatedAt = DateTimeOffset.UtcNow
                };

                _db.Categories.Add(category);
                _logger.LogInformation("Created category: {Name} (slug: {Slug})", categoryName, slug);
            }
        }

        await _db.SaveChangesAsync(ct);
        _logger.LogInformation("Categories seeded successfully");
    }
}

