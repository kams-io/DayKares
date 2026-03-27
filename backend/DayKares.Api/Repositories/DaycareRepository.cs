using DayKares.Api.Models;
using MongoDB.Driver;
using MongoDB.Driver.GeoJsonObjectModel;

namespace DayKares.Api.Repositories;

public class DaycareRepository : IDaycareRepository
{
    private readonly IMongoCollection<Daycare> _collection;

    public DaycareRepository(IMongoDatabase database)
    {
        _collection = database.GetCollection<Daycare>("daycares");
    }

    public async Task CreateGeoIndexAsync(CancellationToken cancellationToken = default)
    {
        var keys = Builders<Daycare>.IndexKeys.Geo2DSphere(x => x.GeoPoint);
        var model = new CreateIndexModel<Daycare>(keys, new CreateIndexOptions { Name = "geo_daycares" });
        try
        {
            await _collection.Indexes.CreateOneAsync(model, cancellationToken: cancellationToken);
        }
        catch (MongoCommandException)
        {
            // Index may already exist
        }
    }

    public async Task<IReadOnlyList<Daycare>> SearchAsync(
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
        CancellationToken cancellationToken = default)
    {
        var filters = new List<FilterDefinition<Daycare>>();

        if (lat.HasValue && lng.HasValue && radiusKm is > 0)
        {
            var point = GeoJson.Point(GeoJson.Geographic(lng.Value, lat.Value));
            var maxMeters = radiusKm.Value * 1000;
            filters.Add(Builders<Daycare>.Filter.Near(x => x.GeoPoint, point, maxMeters));
        }

        // Child must fall within daycare age range
        if (childAgeMonths is >= 0)
        {
            var ca = childAgeMonths.Value;
            filters.Add(Builders<Daycare>.Filter.Lte(d => d.MinAgeMonths, ca));
            filters.Add(Builders<Daycare>.Filter.Gte(d => d.MaxAgeMonths, ca));
        }

        if (minPrice.HasValue)
            filters.Add(Builders<Daycare>.Filter.Gte(d => d.PricePerDay, minPrice.Value));

        if (maxPrice.HasValue)
            filters.Add(Builders<Daycare>.Filter.Lte(d => d.PricePerDay, maxPrice.Value));

        if (type.HasValue)
            filters.Add(Builders<Daycare>.Filter.Eq(d => d.Type, type.Value));

        if (availability.HasValue)
            filters.Add(Builders<Daycare>.Filter.Eq(d => d.Availability, availability.Value));

        if (minRating is > 0)
            filters.Add(Builders<Daycare>.Filter.Gte(d => d.Rating, minRating.Value));

        var filter = filters.Count > 0
            ? Builders<Daycare>.Filter.And(filters)
            : Builders<Daycare>.Filter.Empty;

        return await _collection
            .Find(filter)
            .Skip(skip)
            .Limit(limit)
            .ToListAsync(cancellationToken);
    }

    public async Task<Daycare?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _collection.Find(d => d.Id == id).FirstOrDefaultAsync(cancellationToken);
    }

    public Task InsertAsync(Daycare daycare, CancellationToken cancellationToken = default)
    {
        return _collection.InsertOneAsync(daycare, cancellationToken: cancellationToken);
    }
}
