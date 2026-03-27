using System.Text.Json;
using System.Text.Json.Serialization;
using DayKares.Api.Configuration;
using DayKares.Api.Data;
using DayKares.Api.Repositories;
using DayKares.Api.Services;
using MongoDB.Driver;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddJsonOptions(o =>
{
    o.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    o.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(o => o.SwaggerDoc("v1", new() { Title = "DayKares API", Version = "v1" }));

var mongoSection = builder.Configuration.GetSection(MongoDbSettings.SectionName);
builder.Services.Configure<MongoDbSettings>(mongoSection);

var mongoConn =
    Environment.GetEnvironmentVariable("MONGODB_URI")
    ?? Environment.GetEnvironmentVariable("MongoDb__ConnectionString")
    ?? mongoSection["ConnectionString"]
    ?? "mongodb://localhost:27017";
var dbName =
    Environment.GetEnvironmentVariable("MongoDb__DatabaseName")
    ?? mongoSection["DatabaseName"]
    ?? "daykares";

builder.Services.AddSingleton<IMongoClient>(_ => new MongoClient(mongoConn));
builder.Services.AddSingleton<IMongoDatabase>(sp =>
    sp.GetRequiredService<IMongoClient>().GetDatabase(dbName));

builder.Services.AddScoped<IDaycareRepository, DaycareRepository>();
builder.Services.AddScoped<IDaycareService, DaycareService>();

var corsOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                  ?? new[] { "http://localhost:5173" };
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(corsOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<IMongoDatabase>();
    var repo = scope.ServiceProvider.GetRequiredService<IDaycareRepository>();
    await SeedData.EnsureSeededAsync(db);
    await repo.CreateGeoIndexAsync();
}

app.Run();
