using System.ComponentModel;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Dto
{
    public class UyeDto
    {
        public int Id { get; set; }
        public string Ad { get; set; } = null!;
        public string Soyad { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Telefon { get; set; } = null!;
        [DefaultValue("uye")]
        public string Rol { get; set; } = "uye";
        public DateTime? DogumTarihi { get; set; }
        public cinsiyet_enum Cinsiyet { get; set; }
        public int? GelmeSayisi { get; set; }
    }
}
