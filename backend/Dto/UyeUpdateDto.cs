using static FitnessApp.Enums.Enums;

namespace FitnessApp.Dto
{
    public class UyeUpdateDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Email { get; set; }
        public string Telefon { get; set; }
        public DateTime? DogumTarihi { get; set; }
        public cinsiyet_enum Cinsiyet { get; set; }
        public string AcilDurumTel { get; set; }
        public string? Notlar { get; set; }
        public IFormFile? Fotograf { get; set; }
    }
}
