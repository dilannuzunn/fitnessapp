using FitnessApp.Data;
using FitnessApp.Services;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using static FitnessApp.Enums.Enums;

var builder = WebApplication.CreateBuilder(args);

// 🔹 Firebase konfigürasyonu (appsettings.json içinden okunur)
builder.Services.Configure<FirebaseSettings>(builder.Configuration.GetSection("Firebase"));
builder.Services.AddSingleton<FirebaseService>();

// 🔹 Controller ve JSON ayarları
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// 🔹 Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 🔹 PostgreSQL bağlantısı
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

// 🔹 Uygulama oluşturuluyor
var app = builder.Build();

// 🔹 Development ortamında Swagger aç
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.Run();


// 🔹 Firebase ayarlarını temsil eden sınıf (alt kısımda tanımlanabilir veya ayrı dosyada tutulabilir)
public class FirebaseSettings
{
    public string ProjectId { get; set; } = string.Empty;
}
