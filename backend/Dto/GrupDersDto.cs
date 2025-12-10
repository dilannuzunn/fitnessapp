namespace FitnessApp.Dto
{
    public class GrupDersDto
    {
        
        [Required]
        public DateTime Tarih { get; set; }

        public string? DersIsmi { get; set; }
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
    
        public List<string> GunlerString { get; set; } = new List<string>();
    }

    public class DersGunDto
    {
        public string? Gun { get; set; }
        public TimeSpan BaslangicSaati { get; set; }
        public TimeSpan BitisSaati { get; set; }
    }
    public class DersGunleriDto
    {

        public int Id { get; set; }
        public int GrupDersId { get; set; }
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

        public string DersIsmi { get; set; } = null!;
        public DateTime Tarih { get; set; }
        public TimeSpan Saat { get; set; }
        public string? Aciklama { get; set; }
        public int MaxKatilimci { get; set; }
        public List<DersGunleriDto> DersGunleri { get; set; }
        public DateTime KatilimTarihi { get; set; }
    }




    
}