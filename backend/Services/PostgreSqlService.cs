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
        private readonly string _connectionString;

        public PostgreSqlService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("PostgreSql");
        }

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
    }
}
