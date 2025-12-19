namespace FitnessApp.Dto
{
    public class GrupDersDto
    {
        
        [Required]
        public DateTime Tarih { get; set; }
        public string? DersIsmi { get; set; }
        public int MaxKatilimci { get; set; }
        public string? Aciklama { get; set; }
        public List<DersGunDto> Gunler { get; set; } = new List<DersGunDto>();
        public int AntrenorId { get; set; }
    }

    public class DersGunDto
    {
        public string? Gun { get; set; }
        public TimeSpan BaslangicSaati { get; set; }
        public TimeSpan BitisSaati { get; set; }
    }
    public class DersGunleriDto
    {

        public string? Gun { get; set; }
        public TimeSpan BaslangicSaati { get; set; }
        public TimeSpan BitisSaati { get; set; }

    }
    public class AntrenorDersOzetDto
    {
        public int ToplamDersSayisi { get; set; }
        public int ToplamKatilimciSayisi { get; set; }
    }public class GrupDersResponseUyeDto
    {
        public int GrupDersId { get; set; }

        public string DersIsmi { get; set; } = null!;
        public DateTime Tarih { get; set; }
        public string? Aciklama { get; set; }
        public int MaxKatilimci { get; set; }
        public List<DersGunleriDto> DersGunleri { get; set; }
        public DateTime KatilimTarihi { get; set; }
    }
    
}