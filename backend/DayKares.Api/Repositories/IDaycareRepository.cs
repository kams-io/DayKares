using DayKares.Api.Models;

namespace DayKares.Api.Repositories;

public interface IDaycareRepository
{
    Task<IReadOnlyList<Daycare>> SearchAsync(
        double? lat,
        double? lng,
        double? radiusKm,
        int? childAgeMonths,
        decimal? minPrice,
        decimal? maxPrice,
        DaycareType? type,
        AvailabilityType? availability,
        double? minRating,
        int skip,
        int limit,
        CancellationToken cancellationToken = default);

    Task<Daycare?> GetByIdAsync(string id, CancellationToken cancellationToken = default);

    Task InsertAsync(Daycare daycare, CancellationToken cancellationToken = default);

    Task CreateGeoIndexAsync(CancellationToken cancellationToken = default);
}
