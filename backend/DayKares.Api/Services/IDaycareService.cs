using DayKares.Api.DTOs;

namespace DayKares.Api.Services;

public interface IDaycareService
{
    Task<IReadOnlyList<DaycareListDto>> SearchAsync(
        double? lat,
        double? lng,
        double? radiusKm,
        int? childAgeMonths,
        decimal? minPrice,
        decimal? maxPrice,
        string? type,
        string? availability,
        double? minRating,
        bool? openNow,
        int skip,
        int limit,
        CancellationToken cancellationToken = default);

    Task<DaycareDetailDto?> GetByIdAsync(string id, CancellationToken cancellationToken = default);

    Task<DaycareDetailDto> CreateAsync(CreateDaycareDto dto, CancellationToken cancellationToken = default);
}
