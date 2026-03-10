using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Media;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MediaController : ControllerBase
{
    private readonly IMediaService _media;
    private readonly IValidator<UploadMediaRequest> _validator;

    public MediaController(IMediaService media, IValidator<UploadMediaRequest> validator)
    {
        _media = media;
        _validator = validator;
    }

    [Authorize]
    [HttpPost("upload")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<UploadMediaResponse>> Upload(IFormFile file, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        if (file == null || file.Length == 0) return BadRequest("File is required");

        try
        {
            var req = new UploadMediaRequest(file.FileName, file.ContentType, file.Length);
            var validation = await _validator.ValidateAsync(req, ct);
            if (!validation.IsValid)
            {
                return BadRequest(validation.Errors.Select(e => e.ErrorMessage));
            }

            await using var stream = file.OpenReadStream();
            var res = await _media.UploadAsync(stream, req, userId.Value);
            return Ok(res);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            // Let ExceptionHandlingMiddleware handle it
            throw;
        }
    }

    [HttpGet("{mediaId:guid}")]
    public async Task<ActionResult<MediaResponse>> GetById(Guid mediaId)
    {
        var media = await _media.GetByIdAsync(mediaId);
        return media == null ? NotFound() : Ok(media);
    }

    [Authorize]
    [HttpDelete("{mediaId:guid}")]
    public async Task<IActionResult> Delete(Guid mediaId)
    {
        var ok = await _media.DeleteAsync(mediaId);
        return ok ? NoContent() : NotFound();
    }

    [Authorize]
    [HttpGet("{mediaId:guid}/presigned-url")]
    public async Task<IActionResult> GetPresignedUrl(Guid mediaId, [FromQuery] int expirationMinutes = 60)
    {
        var media = await _media.GetByIdAsync(mediaId);
        if (media == null) return NotFound();

        var uri = new Uri(media.Url);
        var s3Key = uri.AbsolutePath.TrimStart('/');
        var url = await _media.GetPresignedUrlAsync(s3Key, expirationMinutes);
        return Ok(new { url });
    }

    /// <summary>
    /// Serve media file with proper Content-Type headers.
    /// This endpoint generates a presigned URL and redirects to it, allowing private S3 objects to be displayed.
    /// </summary>
    [HttpGet("{mediaId:guid}/serve")]
    public async Task<IActionResult> Serve(Guid mediaId, [FromQuery] int expirationMinutes = 60)
    {
        try
        {
            // Get media info first
            var media = await _media.GetByIdAsync(mediaId);
            if (media == null)
                return NotFound();

            // Generate presigned URL using media ID (service will get original S3 URL from database)
            var presignedUrl = await _media.GetPresignedUrlByMediaIdAsync(mediaId, expirationMinutes);

            // Redirect to presigned URL with proper headers
            Response.Headers.Add("Cache-Control", "public, max-age=3600");
            return Redirect(presignedUrl);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = $"Failed to serve media: {ex.Message}" });
        }
    }

    /// <summary>
    /// Get presigned URL for media file (alternative to serve endpoint).
    /// Returns JSON with the presigned URL that can be used directly in img src.
    /// </summary>
    [HttpGet("{mediaId:guid}/url")]
    public async Task<IActionResult> GetMediaUrl(Guid mediaId, [FromQuery] int expirationMinutes = 60)
    {
        try
        {
            var presignedUrl = await _media.GetPresignedUrlByMediaIdAsync(mediaId, expirationMinutes);
            return Ok(new { url = presignedUrl });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = $"Failed to get media URL: {ex.Message}" });
        }
    }
}

//using Microsoft.AspNetCore.Mvc;
//using RTXP.Application.Abstractions;
//using RTXP.Application.DTOs.Media;

//namespace RTXP.WebApi.Controllers;

//[ApiController]
//[Route("api/[controller]")]
//public class MediaController : ControllerBase
//{
//    private readonly IMediaService _mediaService;
//    private readonly ILogger<MediaController> _logger;

//    public MediaController(IMediaService mediaService, ILogger<MediaController> logger)
//    {
//        _mediaService = mediaService;
//        _logger = logger;
//    }

//    /// <summary>
//    /// Upload a media file to AWS S3
//    /// </summary>
//    [HttpPost("upload")]
//    [Consumes("multipart/form-data")]
//    [ProducesResponseType(typeof(UploadMediaResponse), StatusCodes.Status200OK)]
//    [ProducesResponseType(StatusCodes.Status400BadRequest)]
//    public async Task<IActionResult> Upload(IFormFile file)
//    {
//        if (file == null || file.Length == 0)
//            return BadRequest("File is required");

//        // Validate file size (e.g., max 50MB)
//        const long maxFileSize = 50 * 1024 * 1024;
//        if (file.Length > maxFileSize)
//            return BadRequest($"File size exceeds {maxFileSize / (1024 * 1024)}MB limit");

//        // Validate content type
//        var allowedTypes = new[]
//        {
//            "image/jpeg", "image/png", "image/gif", "image/webp",
//            "video/mp4", "video/mpeg", "video/quicktime",
//            "audio/mpeg", "audio/wav",
//            "application/pdf"
//        };

//        if (!allowedTypes.Contains(file.ContentType.ToLower()))
//            return BadRequest("File type not allowed");

//        try
//        {
//            // TODO: Get userId from authentication context
//            var userId = Guid.Parse("00000000-0000-0000-0000-000000000001"); // Placeholder

//            var request = new UploadMediaRequest(
//                file.FileName,
//                file.ContentType,
//                file.Length
//            );

//            using var stream = file.OpenReadStream();
//            var result = await _mediaService.UploadAsync(stream, request, userId);

//            return Ok(result);
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError(ex, "Error uploading media file");
//            return StatusCode(500, "An error occurred while uploading the file");
//        }
//    }

//    /// <summary>
//    /// Get media by ID
//    /// </summary>
//    [HttpGet("{mediaId}")]
//    [ProducesResponseType(typeof(MediaResponse), StatusCodes.Status200OK)]
//    [ProducesResponseType(StatusCodes.Status404NotFound)]
//    public async Task<IActionResult> GetById(Guid mediaId)
//    {
//        var media = await _mediaService.GetByIdAsync(mediaId);
//        if (media == null)
//            return NotFound();

//        return Ok(media);
//    }

//    /// <summary>
//    /// Delete media by ID
//    /// </summary>
//    [HttpDelete("{mediaId}")]
//    [ProducesResponseType(StatusCodes.Status204NoContent)]
//    [ProducesResponseType(StatusCodes.Status404NotFound)]
//    public async Task<IActionResult> Delete(Guid mediaId)
//    {
//        try
//        {
//            var result = await _mediaService.DeleteAsync(mediaId);
//            if (!result)
//                return NotFound();

//            return NoContent();
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError(ex, "Error deleting media file");
//            return StatusCode(500, "An error occurred while deleting the file");
//        }
//    }

//    /// <summary>
//    /// Get presigned URL for a media file
//    /// </summary>
//    [HttpGet("{mediaId}/presigned-url")]
//    [ProducesResponseType(typeof(string), StatusCodes.Status200OK)]
//    [ProducesResponseType(StatusCodes.Status404NotFound)]
//    public async Task<IActionResult> GetPresignedUrl(Guid mediaId, [FromQuery] int expirationMinutes = 60)
//    {
//        try
//        {
//            var media = await _mediaService.GetByIdAsync(mediaId);
//            if (media == null)
//                return NotFound();

//            var uri = new Uri(media.Url);
//            var s3Key = uri.AbsolutePath.TrimStart('/');
//            var presignedUrl = await _mediaService.GetPresignedUrlAsync(s3Key, expirationMinutes);

//            return Ok(new { url = presignedUrl });
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError(ex, "Error generating presigned URL");
//            return StatusCode(500, "An error occurred while generating the URL");
//        }
//    }
//}

