using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.News;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NewsController : ControllerBase
{
    private readonly INewsService _news;

    public NewsController(INewsService news)
    {
        _news = news;
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<NewsResponse>> GetBySlug(string slug, CancellationToken ct)
        => Ok(await _news.GetBySlugAsync(slug, ct));

    [HttpGet]
    public async Task<ActionResult<PagedResult<NewsResponse>>> GetPublished([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
        => Ok(await _news.GetPublishedAsync(new PagedRequest(page, pageSize), ct));

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<PagedResult<NewsResponse>>> GetMyNews([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _news.GetByAuthorAsync(userId.Value, new PagedRequest(page, pageSize), ct));
    }

    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<PagedResult<NewsResponse>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
        => Ok(await _news.GetAllAsync(new PagedRequest(page, pageSize), ct));

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<NewsResponse>> Create(ContentCreateRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _news.CreateAsync(userId.Value, request, ct));
    }

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<NewsResponse>> Update(Guid id, ContentUpdateRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _news.UpdateAsync(userId.Value, id, request, ct));
    }

    [Authorize]
    [HttpPost("{id:guid}/publish")]
    public async Task<IActionResult> Publish(Guid id, [FromQuery] bool isPublished = true, CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        await _news.PublishAsync(userId.Value, id, isPublished, ct);
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        await _news.DeleteAsync(userId.Value, id, ct);
        return NoContent();
    }
}


