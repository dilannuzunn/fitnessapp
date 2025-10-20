using ChatbotBackend.Services; // Eğer bu kullanılmıyorsa kaldırılabilir
using FitnessApp.Data;
using FitnessApp.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// 🔹 Controllers ve Swagger
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Döngüsel referans hatasını (paket -> salon -> paketler...) engellemek için
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 🔹 Firebase servisi
builder.Services.AddSingleton<FirebaseService>();

// 🔹 PostgreSQL servisi (DbContext)
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("PostgreSql")));

// 🔹 Özel servisler (DI)
builder.Services.AddScoped<PostgreSqlService>();

// 🔹 CORS (React, Flutter veya başka frontend API istekleri için gerekli)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyMethod()
                  .AllowAnyHeader();
        });
});

var app = builder.Build();

// 🔹 Development ortamında Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// 🔹 CORS aktif et
app.UseCors("AllowAll");

app.UseAuthorization();

// 🔹 Controller rotalarını map et
app.MapControllers();

app.Run();
