using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Comments;
using RTXP.Application.DTOs.Common;
using RTXP.Domain.Enums;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CommentsController : ControllerBase
{
    private readonly ICommentService _comments;

    public CommentsController(ICommentService comments)
    {
        _comments = comments;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<CommentResponse>>> GetForContent(
        [FromQuery] Guid contentId,
        [FromQuery] ContentType contentType,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken ct = default)
    {
        return Ok(await _comments.GetForContentAsync(contentId, (int)contentType, new PagedRequest(page, pageSize), ct));
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<CommentResponse>> Create(CommentCreateRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _comments.CreateAsync(userId.Value, request, ct));
    }

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CommentResponse>> Update(Guid id, UpdateCommentRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _comments.UpdateAsync(userId.Value, id, request, ct));
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        await _comments.DeleteAsync(userId.Value, id, ct);
        return NoContent();
    }
}


