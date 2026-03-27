using System.ComponentModel.DataAnnotations;
using DayKares.Api.Models;

namespace DayKares.Api.DTOs;

public record DaycareListDto(
    string Id,
    string Name,
    string Description,
    string Address,
    string City,
    double Lat,
    double Lng,
    int MinAgeMonths,
    int MaxAgeMonths,
    decimal PricePerDay,
    string Type,
    string Availability,
    double Rating,
    IReadOnlyList<string> Images,
    double? DistanceKm);

public record DaycareDetailDto(
    string Id,
    string Name,
    string Description,
    string Address,
    string City,
    double Lat,
    double Lng,
    int MinAgeMonths,
    int MaxAgeMonths,
    decimal PricePerDay,
    string Type,
    string Availability,
    double Rating,
    IReadOnlyList<string> Images,
    DateTime CreatedAt,
    IReadOnlyList<ReviewDto> Reviews);

public record ReviewDto(string Author, string Text, int Stars, string Date);

public class CreateDaycareDto
{
    [Required, MinLength(2), MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required, MaxLength(4000)]
    public string Description { get; set; } = null!;

    [Required]
    public LocationInputDto Location { get; set; } = null!;

    [Range(0, 120)]
    public int MinAgeMonths { get; set; }

    [Range(0, 120)]
    public int MaxAgeMonths { get; set; }

    [Range(0, 500)]
    public decimal PricePerDay { get; set; }

    [Required]
    public string Type { get; set; } = null!; // home | business

    [Required]
    public string Availability { get; set; } = null!; // full-time | part-time

    [Range(0, 5)]
    public double Rating { get; set; }

    public List<string> Images { get; set; } = new();
}

public class LocationInputDto
{
    [Required, MaxLength(300)]
    public string Address { get; set; } = null!;

    [Required, MaxLength(100)]
    public string City { get; set; } = null!;

    [Range(-90, 90)]
    public double Lat { get; set; }

    [Range(-180, 180)]
    public double Lng { get; set; }
}

public static class DaycareMapper
{
    public static DaycareListDto ToListDto(Daycare d, double? distanceKm) => new(
        d.Id,
        d.Name,
        d.Description.Length > 160 ? d.Description[..157] + "…" : d.Description,
        d.Location.Address,
        d.Location.City,
        d.Location.Lat,
        d.Location.Lng,
        d.MinAgeMonths,
        d.MaxAgeMonths,
        d.PricePerDay,
        d.Type.ToString().ToLowerInvariant(),
        d.Availability == AvailabilityType.FullTime ? "full-time" : "part-time",
        d.Rating,
        d.Images,
        distanceKm);

    public static DaycareDetailDto ToDetailDto(Daycare d, IReadOnlyList<ReviewDto> reviews) => new(
        d.Id,
        d.Name,
        d.Description,
        d.Location.Address,
        d.Location.City,
        d.Location.Lat,
        d.Location.Lng,
        d.MinAgeMonths,
        d.MaxAgeMonths,
        d.PricePerDay,
        d.Type.ToString().ToLowerInvariant(),
        d.Availability == AvailabilityType.FullTime ? "full-time" : "part-time",
        d.Rating,
        d.Images,
        d.CreatedAt,
        reviews);
}
