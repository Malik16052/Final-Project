using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Domain.Enums;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LikesController : ControllerBase
{
    private readonly ILikeService _likes;

    public LikesController(ILikeService likes)
    {
        _likes = likes;
    }

    [Authorize]
    [HttpPost("toggle")]
    public async Task<ActionResult<object>> ToggleLike(
        [FromQuery] Guid contentId,
        [FromQuery] ContentType contentType,
        CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        var hasLiked = await _likes.HasLikedAsync(userId.Value, contentId, contentType, ct);
        
        if (hasLiked)
        {
            await _likes.UnlikeAsync(userId.Value, contentId, contentType, ct);
        }
        else
        {
            await _likes.LikeAsync(userId.Value, contentId, contentType, ct);
        }

        var count = await _likes.GetLikeCountAsync(contentId, contentType, ct);
        var isLiked = !hasLiked;

        return Ok(new { isLiked, count });
    }

    [HttpGet("count")]
    public async Task<ActionResult<object>> GetLikeCount(
        [FromQuery] Guid contentId,
        [FromQuery] ContentType contentType,
        CancellationToken ct = default)
    {
        var count = await _likes.GetLikeCountAsync(contentId, contentType, ct);
        return Ok(new { count });
    }

    [Authorize]
    [HttpGet("status")]
    public async Task<ActionResult<object>> GetLikeStatus(
        [FromQuery] Guid contentId,
        [FromQuery] ContentType contentType,
        CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        var isLiked = await _likes.HasLikedAsync(userId.Value, contentId, contentType, ct);
        var count = await _likes.GetLikeCountAsync(contentId, contentType, ct);

        return Ok(new { isLiked, count });
    }
}


