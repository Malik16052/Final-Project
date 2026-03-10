using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Articles;
using RTXP.Application.DTOs.Common;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ArticlesController : ControllerBase
{
    private readonly IArticleService _articles;

    public ArticlesController(IArticleService articles)
    {
        _articles = articles;
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<ArticleResponse>> GetBySlug(string slug, CancellationToken ct)
        => Ok(await _articles.GetBySlugAsync(slug, ct));

    [HttpGet]
    public async Task<ActionResult<PagedResult<ArticleResponse>>> GetPublished([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
        => Ok(await _articles.GetPublishedAsync(new PagedRequest(page, pageSize), ct));

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<PagedResult<ArticleResponse>>> GetMyArticles([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _articles.GetByAuthorAsync(userId.Value, new PagedRequest(page, pageSize), ct));
    }

    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<PagedResult<ArticleResponse>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
        => Ok(await _articles.GetAllAsync(new PagedRequest(page, pageSize), ct));

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<ArticleResponse>> Create(ContentCreateRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _articles.CreateAsync(userId.Value, request, ct));
    }

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ArticleResponse>> Update(Guid id, ContentUpdateRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _articles.UpdateAsync(userId.Value, id, request, ct));
    }

    [Authorize]
    [HttpPost("{id:guid}/publish")]
    public async Task<IActionResult> Publish(Guid id, [FromQuery] bool isPublished = true, CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        await _articles.PublishAsync(userId.Value, id, isPublished, ct);
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        await _articles.DeleteAsync(userId.Value, id, ct);
        return NoContent();
    }
}


