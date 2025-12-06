using System.ComponentModel.DataAnnotations;

namespace FitnessApp.Dto
{
    public class GrupDersDto
    {
        [Required]
        public int DersId { get; set; }

        [Required]
        public DateTime Tarih { get; set; }

        [Required]
        public TimeSpan Saat { get; set; }

        [Required]
        public int MaxKatilimci { get; set; }

        public string? Aciklama { get; set; }

        [Required]
        public List<DersGunDto> Gunler { get; set; } = new List<DersGunDto>();

        // RandevuController için ek property'ler
        public int AntrenorId { get; set; }
        public string? DersAdi { get; set; }
        public int Kapasite { get; set; }
        public TimeSpan BaslangicSaati { get; set; }
        public TimeSpan BitisSaati { get; set; }
        
        // String günler listesi (RandevuController için)
        public List<string> GunlerString { get; set; } = new List<string>();
    }

    public class DersGunDto
    {
        public string? Gun { get; set; }
        public TimeSpan BaslangicSaati { get; set; }
        public TimeSpan BitisSaati { get; set; }
    }
}