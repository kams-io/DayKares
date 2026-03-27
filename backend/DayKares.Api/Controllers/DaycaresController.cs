using DayKares.Api.DTOs;
using DayKares.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace DayKares.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DaycaresController : ControllerBase
{
    private readonly IDaycareService _daycares;

    public DaycaresController(IDaycareService daycares)
    {
        _daycares = daycares;
    }

    /// <summary>Search daycares with optional geo and attribute filters.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<DaycareListDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<DaycareListDto>>> Search(
        [FromQuery] double? lat,
        [FromQuery] double? lng,
        [FromQuery] double? radius,
        [FromQuery] int? maxAge,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        [FromQuery] string? type,
        [FromQuery] string? availability,
        [FromQuery] double? minRating,
        [FromQuery] bool? openNow,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 24,
        CancellationToken cancellationToken = default)
    {
        // maxAge = child's age in months — daycare must accept this age
        var childAgeMonths = maxAge;

        double? radiusKm = radius;
        if (lat is not null && lng is not null)
        {
            radiusKm ??= 35.0;
            if (radiusKm < 0.5) radiusKm = 0.5;
            if (radiusKm > 500) radiusKm = 500;
        }

        if (page < 1) page = 1;
        if (pageSize is < 1 or > 100) pageSize = 24;

        var skip = (page - 1) * pageSize;

        var list = await _daycares.SearchAsync(
            lat, lng, radiusKm,
            childAgeMonths,
            minPrice, maxPrice,
            type, availability,
            minRating,
            openNow,
            skip, pageSize,
            cancellationToken);

        return Ok(list);
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(DaycareDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DaycareDetailDto>> GetById(string id, CancellationToken cancellationToken)
    {
        var d = await _daycares.GetByIdAsync(id, cancellationToken);
        if (d is null) return NotFound();
        return Ok(d);
    }

    [HttpPost]
    [ProducesResponseType(typeof(DaycareDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<DaycareDetailDto>> Create(
        [FromBody] CreateDaycareDto dto,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        try
        {
            var created = await _daycares.CreateAsync(dto, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }
}
