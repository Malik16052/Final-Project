using RTXP.Application;
using RTXP.Infrastructure;
using RTXP.Infrastructure.Persistence.Seed;
using RTXP.Infrastructure.Services.Auth;
using RTXP.WebApi.Extensions;
using RTXP.WebApi.Middlewares;
using RTXP.Application.Abstractions.Services;
using RTXP.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddWebApi(builder.Configuration);

var app = builder.Build();

// Seed database with admin users
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var hasher = scope.ServiceProvider.GetRequiredService<PasswordHasher>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<DatabaseSeeder>>();
    var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    var slugService = scope.ServiceProvider.GetRequiredService<ISlugService>();

    var seeder = new DatabaseSeeder(db, configuration, hasher, logger, slugService);
    await seeder.SeedAsync();
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// CORS must be before other middleware
app.UseCors();

app.UseMiddleware<RequestLoggingMiddleware>();
app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
