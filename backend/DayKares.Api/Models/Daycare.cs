using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Driver.GeoJsonObjectModel;

namespace DayKares.Api.Models;

public class Daycare
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = null!;

    public string Name { get; set; } = null!;
    public string Description { get; set; } = null!;

    public DaycareLocation Location { get; set; } = null!;

    /// <summary>Maximum child age in months (e.g. 60 = 5 years).</summary>
    public int MaxAgeMonths { get; set; }

    /// <summary>Minimum child age in months.</summary>
    public int MinAgeMonths { get; set; }

    public decimal PricePerDay { get; set; }

    /// <summary>home or business</summary>
    [BsonRepresentation(BsonType.String)]
    public DaycareType Type { get; set; }

    /// <summary>full-time or part-time</summary>
    [BsonRepresentation(BsonType.String)]
    public AvailabilityType Availability { get; set; }

    public double Rating { get; set; }

    public List<string> Images { get; set; } = new();

    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; }

    /// <summary>GeoJSON Point for 2dsphere index; [lng, lat].</summary>
    public GeoJsonPoint<GeoJson2DGeographicCoordinates> GeoPoint { get; set; } = null!;
}

public class DaycareLocation
{
    public string Address { get; set; } = null!;
    public string City { get; set; } = null!;
    public double Lat { get; set; }
    public double Lng { get; set; }
}

public enum DaycareType
{
    Home,
    Business
}

public enum AvailabilityType
{
    FullTime,
    PartTime
}
