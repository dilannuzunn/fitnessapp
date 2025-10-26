using ChatbotBackend.Services;
using FitnessApp.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using static FitnessApp.Enums.Enums;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSingleton<FirebaseService>();
var connectionString = builder.Configuration.GetConnectionString("PostgreSql");
builder.Services.AddDbContext<FitnessDbContext>(options =>
    options.UseNpgsql(connectionString, o =>
    {
        o.MapEnum<odeme_tipi_enum>("odeme_tipi_enum");
        o.MapEnum<randevu_tur_enum>("randevu_tur_enum");
        o.MapEnum<randevu_durum_enum>("randevu_durum_enum");
        o.MapEnum<rol_tipi>("rol_tipi");
        o.MapEnum<zorluk_tipi>("zorluk_tipi");
        o.MapEnum<cinsiyet_enum>("cinsiyet_enum");
    })
);


var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.MapControllers();
app.Run();
