using System.ComponentModel;
using System.Text.Json.Serialization;
using Org.BouncyCastle.Asn1.Mozilla;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Dto
{
    public class UyeListeDto
    {
        public int Id { get; set; }
        public string Ad { get; set; } = null!;
        public string Soyad { get; set; } = null!;
        public string Telefon { get; set; } = null!;
        public string? PaketAdi { get; set; }
        public string? Fotograf { get; set; }
        public int KalanGun { get; set; }
        public cinsiyet_enum? Cinsiyet { get; set; }

    }

    public class UyeDetayDto
    {
        public int Id { get; set; }
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Email { get; set; }
        public string Telefon { get; set; }
        public string AcilDurumTel { get; set; }
        public string? Fotograf { get; set; }
        public string PaketAdi { get; set; }
        public int KalanGun { get; set; }
        public rol_tipi Rol { get; set; }
        public DateTime? DogumTarihi { get; set; }
        public cinsiyet_enum? Cinsiyet { get; set; }

        public string? Notlar { get; set; }
        public Guid Token { get; set; }
    }

    public class YeniUyeEkleDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Email { get; set; }
        public string Telefon { get; set; }
        public string AcilDurumTel { get; set; }
        public DateTime? DogumTarihi { get; set; }
        public cinsiyet_enum Cinsiyet { get; set; }
        public IFormFile? Fotograf { get; set; }
        public string? Notlar { get; set; }
        public int PaketId { get; set; }
    }
    public class UyeAnasayfaDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public int? Yas { get; set; }
        public string? Fotograf { get; set; }
        public decimal? Boy { get; set; }
        public decimal? Kilo { get; set; }
        public string? PaketAdi { get; set; }
    }
    public class UyeProfilUpdateDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Telefon { get; set; }
        public string Email { get; set; }
        public DateTime? DogumTarihi { get; set; }

        [JsonConverter(typeof(JsonStringEnumConverter))]
        public cinsiyet_enum? Cinsiyet { get; set; }

        public decimal Boy { get; set; }
        public decimal Kilo { get; set; }
        public IFormFile? Fotograf { get; set; }
    }


}

