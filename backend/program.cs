using FitnessApp.Data;
using FitnessApp.Services;
using Hangfire;
using Hangfire.PostgreSql;
using System.Text.Json.Serialization;
using static FitnessApp.Enums.Enums;

var builder = WebApplication.CreateBuilder(args);

// 🔹 JSON ayarları
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// 🔹 Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 🔹 Firebase ve EF Core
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
        o.MapEnum<giris_durum_enum>("giris_durum_enum");
        o.MapEnum<abonelik_durum_enum>("abonelik_durum_enum");
    })
);

// 🔹 Scoped servisler (QrService)
builder.Services.AddScoped<QrService>();

// 🔹 Hangfire
builder.Services.AddHangfire(config =>
    config.UsePostgreSqlStorage(builder.Configuration.GetConnectionString("PostgreSql")));
builder.Services.AddHangfireServer();

var app = builder.Build();

// 🔹 Middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHangfireDashboard(); // Hangfire paneli
app.UseHttpsRedirection();
app.MapControllers();

// 🔹 Günlük otomatik QR yenileme
RecurringJob.AddOrUpdate<QrService>(
    "refresh-qr-every-5-min",
    service => service.RefreshAllQrAsync(),
    "*/2 * * * *" // 🔹 her 5 dakikada bir
);


app.Run();
