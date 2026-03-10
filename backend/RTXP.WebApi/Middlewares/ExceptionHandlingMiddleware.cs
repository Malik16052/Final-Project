using RTXP.Application.Common.Exceptions;
using Microsoft.AspNetCore.Hosting;

namespace RTXP.WebApi.Middlewares;

public class ExceptionHandlingMiddleware : IMiddleware
{
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(ILogger<ExceptionHandlingMiddleware> logger)
    {
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        try
        {
            await next(context);
        }
        catch (AppException ex)
        {
            _logger.LogWarning(ex, "AppException: {Message}", ex.Message);
            await WriteErrorAsync(context, ex.StatusCode, ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);

            // In development, show detailed error
            var isDevelopment = context.RequestServices.GetRequiredService<IWebHostEnvironment>().IsDevelopment();
            var errorMessage = isDevelopment
                ? $"{ex.Message}\n\nStack Trace:\n{ex.StackTrace}"
                : "Internal Server Error";

            await WriteErrorAsync(context, StatusCodes.Status500InternalServerError, errorMessage);
        }
    }

    private static async Task WriteErrorAsync(HttpContext context, int statusCode, string message)
    {
        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";

        var payload = new
        {
            error = message,
            statusCode
        };

        await context.Response.WriteAsJsonAsync(payload);
    }
}


