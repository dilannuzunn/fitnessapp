using static FitnessApp.Enums.Enums;

namespace FitnessApp.Dto
{
    public class RandevuDto
    {
        public int AntrenorId { get; set; }
        public int UyeId { get; set; }
    
        public int SalonId { get; set; } = 1;
        public DateTime BaslangicZamani { get; set; }
        public DateTime BitisZamani { get; set; }
        public randevu_tur_enum Tur { get; set; }
        public randevu_durum_enum Durum { get; set; }
    }
}
