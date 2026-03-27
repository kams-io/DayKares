using DayKares.Api.Models;
using MongoDB.Bson;
using MongoDB.Driver;
using MongoDB.Driver.GeoJsonObjectModel;

namespace DayKares.Api.Data;

public static class SeedData
{
    /// <summary>Seed San Francisco Bay Area coordinates (lat, lng).</summary>
    public static IReadOnlyList<Daycare> BuildDaycares()
    {
        var now = DateTime.UtcNow.AddDays(-30);
        var photos = new[]
        {
            "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1200",
            "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=1200",
            "https://images.unsplash.com/photo-1560253023-3ec5d502959f?w=1200",
            "https://images.unsplash.com/photo-1544776193-352d25ca82cd?w=1200",
            "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=1200"
        };

        Daycare D(
            string name,
            string desc,
            string addr,
            string city,
            double lat,
            double lng,
            int minM,
            int maxM,
            decimal price,
            DaycareType type,
            AvailabilityType avail,
            double rating,
            int photoIdx) => new()
        {
            Id = ObjectId.GenerateNewId().ToString(),
            Name = name,
            Description = desc,
            Location = new DaycareLocation
            {
                Address = addr,
                City = city,
                Lat = lat,
                Lng = lng
            },
            MinAgeMonths = minM,
            MaxAgeMonths = maxM,
            PricePerDay = price,
            Type = type,
            Availability = avail,
            Rating = rating,
            Images = new List<string> { photos[photoIdx % photos.Length], photos[(photoIdx + 1) % photos.Length] },
            CreatedAt = now,
            GeoPoint = GeoJson.Point(GeoJson.Geographic(lng, lat))
        };

        return new List<Daycare>
        {
            D("Little Sprouts Mission", "Play-based curriculum with bilingual circle time and a sunny outdoor yard.",
                "2140 Mission St", "San Francisco", 37.7599, -122.4148, 12, 60, 95, DaycareType.Business, AvailabilityType.FullTime, 4.8, 0),
            D("Harbor Lights Family Care", "Small licensed home with max 8 children and homemade lunches.",
                "88 Bay View Cir", "San Francisco", 37.7484, -122.4030, 6, 48, 72, DaycareType.Home, AvailabilityType.PartTime, 4.9, 1),
            D("Pacific Pebbles Center", "STEM corners, music classes twice weekly, and secure keypad entry.",
                "4500 Irving St", "San Francisco", 37.7633, -122.4808, 18, 72, 110, DaycareType.Business, AvailabilityType.FullTime, 4.6, 2),
            D("Oak & Ivy Home Daycare", "Warm residential program walking distance to Golden Gate Park.",
                "520 Parnassus Ave", "San Francisco", 37.7635, -122.4578, 3, 36, 88, DaycareType.Home, AvailabilityType.FullTime, 4.7, 3),
            D("Sunbeam SoMa", "Modern facility with camera streaming and flexible drop-in days.",
                "180 Howard St", "San Francisco", 37.7896, -122.3935, 24, 60, 105, DaycareType.Business, AvailabilityType.PartTime, 4.5, 4),
            D("Cypress Kids Co-op", "Parent co-op model with rotating classroom helpers.",
                "901 Valencia St", "San Francisco", 37.7577, -122.4214, 12, 48, 65, DaycareType.Home, AvailabilityType.PartTime, 4.8, 0),
            D("Bay Bridge Early Learning", "Large gross-motor room and chef-prepared organic snacks.",
                "2100 3rd St", "San Francisco", 37.7629, -122.3886, 6, 54, 98, DaycareType.Business, AvailabilityType.FullTime, 4.4, 1),
            D("Willow Nest", "Montessori-inspired materials in a quiet residential cul-de-sac.",
                "44 Willow Rd", "Oakland", 37.8044, -122.2712, 18, 60, 79, DaycareType.Home, AvailabilityType.FullTime, 4.9, 2),
            D("Lake Merritt Little Learners", "Field trips to the bird sanctuary and weekly yoga for toddlers.",
                "300 Grand Ave", "Oakland", 37.8112, -122.2544, 12, 72, 92, DaycareType.Business, AvailabilityType.FullTime, 4.6, 3),
            D("Redwood Room Childcare", "Inclusive environment with ASL basics and sensory-friendly spaces.",
                "1200 Broadway", "Oakland", 37.8114, -122.2732, 0, 36, 85, DaycareType.Business, AvailabilityType.PartTime, 4.7, 4),
            D("Berkeley Hills Playhouse", "Reggio-inspired studios and edible schoolyard partnership.",
                "1800 Rose St", "Berkeley", 37.8799, -122.2694, 24, 60, 102, DaycareType.Business, AvailabilityType.FullTime, 4.8, 0),
            D("Elm Street Nest", "Cozy home program emphasizing outdoor rain-or-shine play.",
                "55 Elm St", "Berkeley", 37.8652, -122.2880, 9, 48, 68, DaycareType.Home, AvailabilityType.PartTime, 4.5, 1),
            D("Alameda Seaside Kids", "Waterfront walks and a dedicated nap loft with sound machines.",
                "900 Central Ave", "Alameda", 37.7652, -122.2746, 6, 48, 90, DaycareType.Business, AvailabilityType.FullTime, 4.6, 2),
            D("Peninsula Peas & Carrots", "Farm-to-table snacks and parent Slack channel updates.",
                "400 El Camino Real", "Burlingame", 37.5799, -122.3453, 12, 60, 115, DaycareType.Business, AvailabilityType.FullTime, 4.7, 3),
            D("South City Sprouts", "Evening care until 7pm — ideal for shift workers.",
                "180 Grand Ave", "South San Francisco", 37.6547, -122.4077, 18, 72, 82, DaycareType.Home, AvailabilityType.FullTime, 4.3, 4),
            D("Daly City Rainbow Room", "Filipino comfort meals on Fridays and karaoke-free nap time.",
                "300 Junipero Serra Blvd", "Daly City", 37.7038, -122.4694, 3, 42, 74, DaycareType.Home, AvailabilityType.PartTime, 4.8, 0),
            D("Marina Montessori Steps", "Low shelves, child-height sinks, and daily nature journals.",
                "2100 Chestnut St", "San Francisco", 37.8001, -122.4399, 24, 60, 125, DaycareType.Business, AvailabilityType.FullTime, 4.9, 1),
            D("Noe Valley Nook", "Two-story Victorian converted with rooftop play deck.",
                "3900 24th St", "San Francisco", 37.7521, -122.4310, 6, 54, 99, DaycareType.Home, AvailabilityType.FullTime, 4.7, 2)
        };
    }

    public static async Task EnsureSeededAsync(IMongoDatabase db, CancellationToken ct = default)
    {
        var col = db.GetCollection<Daycare>("daycares");
        var count = await col.CountDocumentsAsync(FilterDefinition<Daycare>.Empty, cancellationToken: ct);
        if (count > 0) return;

        var batch = BuildDaycares();
        await col.InsertManyAsync(batch, cancellationToken: ct);
    }
}
