using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Users;
using RTXP.Application.DTOs.Authors;
using RTXP.WebApi.Extensions;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _users;
    private readonly IAuthorRequestService _authorRequests;

    public UsersController(IUserService users, IAuthorRequestService authorRequests)
    {
        _users = users;
        _authorRequests = authorRequests;
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserMeResponse>> Me(CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _users.GetMeAsync(userId.Value, ct));
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<ActionResult<UserMeResponse>> UpdateMe(UpdateMeRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _users.UpdateMeAsync(userId.Value, request, ct));
    }

    [Authorize]
    [HttpPost("me/change-password")]
    public async Task<ActionResult> ChangePassword(ChangePasswordRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        await _users.ChangePasswordAsync(userId.Value, request, ct);
        return Ok(new { message = "Şifrə uğurla dəyişdirildi" });
    }

    [Authorize]
    [HttpPost("me/change-email")]
    public async Task<ActionResult> ChangeEmail(ChangeEmailRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        await _users.ChangeEmailAsync(userId.Value, request, ct);
        return Ok(new { message = "Email uğurla dəyişdirildi" });
    }

    [Authorize]
    [HttpDelete("me")]
    public async Task<ActionResult> DeleteMe(CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        await _users.Remove(userId.Value, ct);
        return Ok(new { message = "Hesab uğurla silindi" });
    }

    [Authorize]
    [HttpPost("me/author-request")]
    public async Task<ActionResult<AuthorRequestResponse>> ApplyForAuthor(AuthorApplyRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        return Ok(await _authorRequests.ApplyAsync(userId.Value, request, ct));
    }

    [Authorize]
    [HttpGet("me/author-request")]
    public async Task<ActionResult<AuthorRequestResponse>> GetMyAuthorRequest(CancellationToken ct)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();

        var request = await _authorRequests.GetMyRequestAsync(userId.Value, ct);
        if (request == null) return NotFound(new { message = "Müraciət tapılmadı" });
        return Ok(request);
    }
}


