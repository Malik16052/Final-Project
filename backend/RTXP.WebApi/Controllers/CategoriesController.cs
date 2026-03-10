using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RTXP.Application.Abstractions.Services;
using RTXP.Domain.Entities;

namespace RTXP.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _categories;

    public CategoriesController(ICategoryService categories)
    {
        _categories = categories;
    }

    public record CategoryUpsertRequest(string Name, string? Description);

    [HttpGet]
    public async Task<ActionResult<List<Category>>> GetAll(CancellationToken ct)
        => Ok(await _categories.GetAllAsync(ct));

    [HttpGet("active")]
    public async Task<ActionResult<List<Category>>> GetActive(CancellationToken ct)
        => Ok(await _categories.GetActiveAsync(ct));

    [HttpGet("{slug}")]
    public async Task<ActionResult<Category>> GetBySlug(string slug, CancellationToken ct)
    {
        var c = await _categories.GetBySlugAsync(slug, ct);
        return c == null ? NotFound() : Ok(c);
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<Category>> Create(CategoryUpsertRequest request, CancellationToken ct)
        => Ok(await _categories.CreateAsync(request.Name, request.Description, ct));

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<Category>> Update(Guid id, CategoryUpsertRequest request, CancellationToken ct)
        => Ok(await _categories.UpdateAsync(id, request.Name, request.Description, ct));

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var ok = await _categories.DeleteAsync(id, ct);
        return ok ? NoContent() : NotFound();
    }
}


