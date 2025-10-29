using static FitnessApp.Enums.Enums;

namespace FitnessApp.Dto
{
    public class RandevuCreateDto
    {
        public int AntrenorId { get; set; }           // Frontend’den gelecek
        public DateTime BaslangicZamani { get; set; }
        public DateTime BitisZamani { get; set; }
        public randevu_tur_enum Tur { get; set; }              // "Ozel" veya "Grup"
        public randevu_durum_enum Durum { get; set; }            // Enum değeri
    }
}
