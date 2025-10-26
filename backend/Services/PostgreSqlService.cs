using FitnessApp.Models;
using Dapper;
using Npgsql;
using Microsoft.Extensions.Configuration;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace FitnessApp.Services
{
    public class PostgreSqlService
    {
        private readonly string? _connectionString;

        public PostgreSqlService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("PostgreSql");
        }

        // 🔹 Hareketleri çek
        public async Task<IEnumerable<Hareket>> GetHareketlerAsync()
        {
            const string sql = @"
                SELECT 
                    hareket_id, 
                    hareket_adi,  
                    kategori, 
                    zorluk_seviyesi
                FROM hareketler;
            ";

            using var connection = new NpgsqlConnection(_connectionString);
            return await connection.QueryAsync<Hareket>(sql);
        }

        // 🔹 Salonları çek
        public async Task<IEnumerable<Salon>> GetSalonlarAsync()
        {
            const string sql = @"
                SELECT 
                    salon_id AS ""SalonId"",
                    ad AS ""Ad"",
                    adres AS ""Adres"",
                    telefon AS ""Telefon"",
                    kapasite AS ""Kapasite""
                FROM salon;
            ";

            using var connection = new NpgsqlConnection(_connectionString);
            return await connection.QueryAsync<Salon>(sql);
        }

        // 🔹 Belirli bir salonun paketlerini çek
        public async Task<IEnumerable<Paket>> GetPaketlerBySalonIdAsync(int salonId)
        {
            const string sql = @"
                SELECT 
                    paket_id AS ""PaketId"",
                    salon_id AS ""SalonId"",
                    paket_adi AS ""PaketAdi"",
                    paket_detayi AS ""PaketDetayi"",
                    fiyat AS ""Fiyat"",
                    sure_gun AS ""SureGun""
                FROM paketler
                WHERE salon_id = @SalonId;
            ";

            using var connection = new NpgsqlConnection(_connectionString);
            return await connection.QueryAsync<Paket>(sql, new { SalonId = salonId });
        }
    }
}
