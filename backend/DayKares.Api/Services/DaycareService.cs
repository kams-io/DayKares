using DayKares.Api.DTOs;
using DayKares.Api.Models;
using DayKares.Api.Repositories;
using MongoDB.Bson;
using MongoDB.Driver.GeoJsonObjectModel;

namespace DayKares.Api.Services;

public class DaycareService : IDaycareService
{
    private readonly IDaycareRepository _repo;

    public DaycareService(IDaycareRepository repo)
    {
        _repo = repo;
    }

    public async Task<IReadOnlyList<DaycareListDto>> SearchAsync(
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
        CancellationToken cancellationToken = default)
    {
        var typeEnum = ParseType(type);
        var availEnum = ParseAvailability(availability);

        // "Open now" mock: outside 8–18 local time, no results when filter is on
        if (openNow == true)
        {
            var hour = DateTime.Now.Hour;
            if (hour < 8 || hour >= 18)
                return Array.Empty<DaycareListDto>();
        }

        var list = await _repo.SearchAsync(
            lat, lng, radiusKm, childAgeMonths, minPrice, maxPrice,
            typeEnum, availEnum, minRating, skip, limit, cancellationToken);

        IEnumerable<Daycare> ordered = list;
        if (lat.HasValue && lng.HasValue)
        {
            ordered = list
                .Select(d => (d, Dist: GeoUtils.DistanceKm(lat.Value, lng.Value, d.Location.Lat, d.Location.Lng)))
                .OrderBy(x => x.Dist)
                .Select(x => x.d);
        }

        return ordered.Select(d =>
        {
            double? dist = null;
            if (lat.HasValue && lng.HasValue)
                dist = Math.Round(GeoUtils.DistanceKm(lat.Value, lng.Value, d.Location.Lat, d.Location.Lng), 2);
            return DaycareMapper.ToListDto(d, dist);
        }).ToList();
    }

    public async Task<DaycareDetailDto?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        var d = await _repo.GetByIdAsync(id, cancellationToken);
        if (d is null) return null;
        return DaycareMapper.ToDetailDto(d, MockReviews(d.Id));
    }

    public async Task<DaycareDetailDto> CreateAsync(CreateDaycareDto dto, CancellationToken cancellationToken = default)
    {
        var type = ParseType(dto.Type) ?? throw new ArgumentException("Invalid type");
        var availability = ParseAvailability(dto.Availability) ?? throw new ArgumentException("Invalid availability");

        var daycare = new Daycare
        {
            Id = ObjectId.GenerateNewId().ToString(),
            Name = dto.Name,
            Description = dto.Description,
            Location = new DaycareLocation
            {
                Address = dto.Location.Address,
                City = dto.Location.City,
                Lat = dto.Location.Lat,
                Lng = dto.Location.Lng
            },
            MinAgeMonths = dto.MinAgeMonths,
            MaxAgeMonths = dto.MaxAgeMonths,
            PricePerDay = dto.PricePerDay,
            Type = type,
            Availability = availability,
            Rating = dto.Rating,
            Images = dto.Images.Count > 0 ? dto.Images : new List<string> { "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800" },
            CreatedAt = DateTime.UtcNow,
            GeoPoint = GeoJson.Point(GeoJson.Geographic(dto.Location.Lng, dto.Location.Lat))
        };

        await _repo.InsertAsync(daycare, cancellationToken);
        return DaycareMapper.ToDetailDto(daycare, MockReviews(daycare.Id));
    }

    private static DaycareType? ParseType(string? s) => s?.ToLowerInvariant() switch
    {
        "home" => DaycareType.Home,
        "business" => DaycareType.Business,
        null => null,
        _ => null
    };

    private static AvailabilityType? ParseAvailability(string? s) => s?.ToLowerInvariant() switch
    {
        "full-time" or "fulltime" => AvailabilityType.FullTime,
        "part-time" or "parttime" => AvailabilityType.PartTime,
        null => null,
        _ => null
    };

    private static IReadOnlyList<ReviewDto> MockReviews(string daycareId)
    {
        var seed = daycareId.GetHashCode();
        var rnd = new Random(seed);
        var n = 3 + rnd.Next(0, 4);
        var authors = new[] { "Sam T.", "Jordan M.", "Alex R.", "Casey L.", "Riley P.", "Morgan K." };
        var snippets = new[]
        {
            "Warm staff and spotless facility. Our toddler loves it here.",
            "Flexible hours and great communication via the app.",
            "Nutritious meals and lots of outdoor play.",
            "Would recommend — professional and caring.",
            "Small group sizes; we felt our child was truly seen.",
            "A bit pricey but worth every penny for the quality."
        };
        var list = new List<ReviewDto>();
        for (var i = 0; i < n; i++)
        {
            var stars = 4 + rnd.Next(0, 2);
            list.Add(new ReviewDto(
                authors[rnd.Next(authors.Length)],
                snippets[rnd.Next(snippets.Length)],
                stars,
                DateTime.UtcNow.AddDays(-rnd.Next(1, 120)).ToString("yyyy-MM-dd")));
        }
        return list;
    }
}
