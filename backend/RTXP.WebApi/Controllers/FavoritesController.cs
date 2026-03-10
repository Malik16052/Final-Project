using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Domain.Enums;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FavoritesController : ControllerBase
{
    private readonly IFavoriteService _favorites;

    public FavoritesController(IFavoriteService favorites)
    {
        _favorites = favorites;
    }

    [Authorize]
    [HttpPost("toggle")]
    public async Task<ActionResult<object>> ToggleFavorite(
        [FromQuery] Guid contentId,
        [FromQuery] ContentType contentType,
        CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        var isFavorite = await _favorites.IsFavoriteAsync(userId.Value, contentId, contentType, ct);
        
        if (isFavorite)
        {
            await _favorites.RemoveFromFavoritesAsync(userId.Value, contentId, contentType, ct);
        }
        else
        {
            await _favorites.AddToFavoritesAsync(userId.Value, contentId, contentType, ct);
        }

        var count = await _favorites.GetFavoriteCountAsync(contentId, contentType, ct);
        var isFav = !isFavorite;
        return Ok(new { isFavorite = isFav, count = count });
    }

    [HttpGet("count")]
    public async Task<ActionResult<object>> GetFavoriteCount(
        [FromQuery] Guid contentId,
        [FromQuery] ContentType contentType,
        CancellationToken ct = default)
    {
        var count = await _favorites.GetFavoriteCountAsync(contentId, contentType, ct);
        return Ok(new { count });
    }

    [Authorize]
    [HttpGet("status")]
    public async Task<ActionResult<object>> GetFavoriteStatus(
        [FromQuery] Guid contentId,
        [FromQuery] ContentType contentType,
        CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        var isFavorite = await _favorites.IsFavoriteAsync(userId.Value, contentId, contentType, ct);
        var count = await _favorites.GetFavoriteCountAsync(contentId, contentType, ct);

        return Ok(new { isFavorite, count });
    }
}


