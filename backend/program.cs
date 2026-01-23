using FitnessApp.Data;
using FitnessApp.Helpers;
using FitnessApp.Services;
using Hangfire;
using Hangfire.PostgreSql;
using System.Text.Json.Serialization;
using static FitnessApp.Enums.Enums;
AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "Fitness API", Version = "v1" });

    c.AddSecurityDefinition("ApiToken", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Name = "Authorization",
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Description = "Admin tokeninizi buraya girin (GUID formatında)"
    });

    c.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "ApiToken"
                }
            },
            new string[] {}
        }
    });
});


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
        o.MapEnum<izin_durumu_enum>("izin_durumu_enum");
    })
);
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
});


builder.Services.AddScoped<IUserProfileService, UserProfileService>();
builder.Services.AddScoped<AuthHelper>();
builder.Services.AddScoped<QrService>();
builder.Services.AddScoped<MailService>();
builder.Services.AddScoped<FirebaseUploader>();
builder.Services.AddHttpClient<GroqService>();

// 🔹 Hangfire
builder.Services.AddHangfire(config =>
    config.UsePostgreSqlStorage(builder.Configuration.GetConnectionString("PostgreSql")));
builder.Services.AddHangfireServer();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}



app.UseRouting();                        
app.UseMiddleware<TokenAuthMiddleware>(); 
app.UseAuthorization();                   

app.UseHangfireDashboard();

app.MapControllers();                     



RecurringJob.AddOrUpdate<QrService>(
    "refresh-qr-daily",
    service => service.RefreshAllQrAsync(),
    "0 0 * * *"
);
RecurringJob.AddOrUpdate<BildirimService>(
    "kupon-bildirimi",
    service => service.SendKuponNotifications(),
    "*/10 * * * *"
);

RecurringJob.AddOrUpdate<BildirimService>(
    "expired-coupon-check",
    service => service.DeactivateExpiredCoupons(),
    Cron.Daily
);
RecurringJob.AddOrUpdate<BildirimService>(
    "abonelikleri-pasife-cek",
    x => x.DeactivateExpiredSubscriptions(),
    Cron.Daily
);


// Doğum günü bildirimlerini her gün 08:00'de çalıştır
RecurringJob.AddOrUpdate<BildirimService>(
    "dogum-gunu-bildirimleri",
    service => service.SendBirthdayNotifications(),
    "0 8 * * *"
);
// Yeni abonelikleri her saat başı kontrol et ve hoş geldin mesajı gönder
RecurringJob.AddOrUpdate<BildirimService>(
    "yeni-abonelik-bildirimi",
    service => service.SendNewSubscriptionWelcome(),
    "0 * * * *" 
);
RecurringJob.AddOrUpdate<BildirimService>(
    "ozel-ders-bildirimi",
    service => service.SendPendingPrivateLessonNotifications(),
    "0 * * * *"
);
// ❌ İptal edilen özel dersler için bildirim
RecurringJob.AddOrUpdate<BildirimService>(
    "ozel-ders-iptal-bildirimleri",
    service => service.SendCancelledPrivateLessonNotifications(),
    "*/10 * * * *" // 10 dakikada bir kontrol
);


// Özel ders bildirimlerini her saat başı kontrol et
RecurringJob.AddOrUpdate<BildirimService>(
    "ozel-ders-bildirimi",
    service => service.SendPendingPrivateLessonNotifications(),
    "0 * * * *"  // Her saat başı
);


// Abonelik bitiş hatırlatmalarını her gün 09:00'da çalıştır
RecurringJob.AddOrUpdate<BildirimService>(
    "abonelik-bitis-15-gun",
    service => service.SendSubscriptionExpiryReminders(),
    "0 9 * * *"
);

// Grup ders hatırlatmalarını her saat başı çalıştır
RecurringJob.AddOrUpdate<BildirimService>(
    "grup-ders-hatirlatma",
    service => service.SendGroupLessonReminders(),
    "0 * * * *"
);

RecurringJob.AddOrUpdate<HangfireService>(
    "antrenor-izin-durum-guncelleme",
    service => service.UpdateTrainerStatusBasedOnLeaveAsync(),
    "1 0 * * *" // Her gün saat 00:01'de çalışır
);


app.Run();