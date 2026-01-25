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
        public DateTime Tarih { get; set; }
        public bool KatildiMi { get; set; } // Bu tarihte katılıp katılmadığı
        public bool IptalMi { get; set; } // ✅ İzin nedeniyle iptal edildi mi
        public int KatilimciSayisi { get; set; } // O gün için katılımcı sayısı
        public List<KatilimciDto> Son5Katilimci { get; set; } = new List<KatilimciDto>(); // Son 5 katılımcı
    }

    public class KatilimciDto
    {
        public string? Ad { get; set; }
        public string? Soyad { get; set; }
        public string? Fotograf { get; set; } // Kullanıcı fotoğrafı
    }

    public class AntrenorDersOzetDto
    {
        public int ToplamDersSayisi { get; set; }
        public int ToplamKatilimciSayisi { get; set; }
    }

    public class GrupDersResponseUyeDto
    {
        public int GrupDersId { get; set; }

        public string DersIsmi { get; set; } = null!;
        public string? Aciklama { get; set; }
        public int MaxKatilimci { get; set; }
        public List<DersGunleriDto> DersGunleri { get; set; } = new List<DersGunleriDto>();
        public DateTime KatilimTarihi { get; set; }
        public string? AntrenorAdi { get; set; }
        public string? SalonAdi { get; set; }
    }
}