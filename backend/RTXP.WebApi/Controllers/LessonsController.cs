using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Lessons;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LessonsController : ControllerBase
{
    private readonly ILessonService _lessons;

    public LessonsController(ILessonService lessons)
    {
        _lessons = lessons;
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<LessonResponse>> GetBySlug(string slug, CancellationToken ct)
        => Ok(await _lessons.GetBySlugAsync(slug, ct));

    [HttpGet]
    public async Task<ActionResult<PagedResult<LessonResponse>>> GetPublished([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
        => Ok(await _lessons.GetPublishedAsync(new PagedRequest(page, pageSize), ct));

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<PagedResult<LessonResponse>>> GetMyLessons([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _lessons.GetByAuthorAsync(userId.Value, new PagedRequest(page, pageSize), ct));
    }

    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<PagedResult<LessonResponse>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
        => Ok(await _lessons.GetAllAsync(new PagedRequest(page, pageSize), ct));

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<LessonResponse>> Create(ContentCreateRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _lessons.CreateAsync(userId.Value, request, ct));
    }

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<LessonResponse>> Update(Guid id, ContentUpdateRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _lessons.UpdateAsync(userId.Value, id, request, ct));
    }

    [Authorize]
    [HttpPost("{id:guid}/publish")]
    public async Task<IActionResult> Publish(Guid id, [FromQuery] bool isPublished = true, CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        await _lessons.PublishAsync(userId.Value, id, isPublished, ct);
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        await _lessons.DeleteAsync(userId.Value, id, ct);
        return NoContent();
    }
}


