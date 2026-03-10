using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Authors;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Users;
using RTXP.Domain.Enums;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AdminController : ControllerBase
{
    private readonly IUserService _users;
    private readonly IAuthorRequestService _authorRequests;

    public AdminController(IUserService users, IAuthorRequestService authorRequests)
    {
        _users = users;
        _authorRequests = authorRequests;
    }

    [HttpPost("users/{id:guid}/block")]
    public async Task<IActionResult> BlockUser(Guid id, CancellationToken ct)
    {
        await _users.BlockAsync(id, ct);
        return NoContent();
    }

    [HttpPost("users/{id:guid}/unblock")]
    public async Task<IActionResult> UnblockUser(Guid id, CancellationToken ct)
    {
        await _users.UnblockAsync(id, ct);
        return NoContent();
    }

    [HttpPut("users/{id:guid}")]
    public async Task<ActionResult<UserProfileResponse>> UpdateUser(Guid id, [FromBody] UpdateUserRequest request, CancellationToken ct)
    {
        var adminRequest = new AdminUpdateUserRequest(
            request.FullName,
            request.IsBlocked,
            !string.IsNullOrWhiteSpace(request.Role) ? ParseRole(request.Role) : null
        );
        return Ok(await _users.UpdateUserAsync(id, adminRequest, ct));
    }

    private static UserRoles? ParseRole(string role)
    {
        return role.ToLowerInvariant() switch
        {
            "user" => UserRoles.User,
            "author" => UserRoles.Author,
            "admin" => UserRoles.Admin,
            _ => null
        };
    }

    [HttpDelete("users/{id:guid}")]
    public async Task<IActionResult> SoftDeleteUser(Guid id, CancellationToken ct)
    {
        await _users.Remove(id, ct);
        return NoContent();
    }

    [HttpGet("users")]
    public async Task<ActionResult<PagedResult<UserProfileResponse>>> GetAllUsers(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchQuery = null,
        CancellationToken ct = default)
    {
        return Ok(await _users.GetAllUsersAsync(new PagedRequest(page, pageSize), searchQuery, ct));
    }

    [HttpGet("author-requests")]
    public async Task<ActionResult<PagedResult<AuthorRequestResponse>>> GetAuthorRequests([FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
        => Ok(await _authorRequests.GetAllAsync(new PagedRequest(page, pageSize), ct));

    [HttpPost("author-requests/{id:guid}/approve")]
    public async Task<ActionResult<AuthorRequestResponse>> ApproveAuthorRequest(Guid id, CancellationToken ct)
    {
        var reviewerId = User.GetUserId();
        if (reviewerId == null) return Unauthorized();
        return Ok(await _authorRequests.ApproveAsync(id, reviewerId.Value, ct));
    }

    [HttpPost("author-requests/{id:guid}/reject")]
    public async Task<ActionResult<AuthorRequestResponse>> RejectAuthorRequest(Guid id, ReviewAuthorRequest request, CancellationToken ct)
    {
        var reviewerId = User.GetUserId();
        if (reviewerId == null) return Unauthorized();
        return Ok(await _authorRequests.RejectAsync(id, reviewerId.Value, request, ct));
    }
}


