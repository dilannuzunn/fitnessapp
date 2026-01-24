namespace FitnessApp.Dto
{
    public class GrupDersResponseDto
    {
        public int GrupDersId { get; set; }
        public string? DersIsmi { get; set; }
        public DateTime Tarih { get; set; }
        public int MaxKatilimci { get; set; }
        public string? Aciklama { get; set; }
        public List<DersGunleriDto>? DersGunleri { get; set; }
        public bool KatildiMi { get; set; }
        public string? AntrenorAdi { get; set; }
        public string? SalonAdi { get; set; }

    }
    public class GrupDersResponseAdminDto
    {
        public int GrupDersId { get; set; }
        public int KatilimciSayisi { get; set; }
        public DateTime Tarih { get; set; }
        public string? DersIsmi { get; set; }
        public int MaxKatilimci { get; set; }
        public string? Aciklama { get; set; }
        public int? AntrenorId { get; set; }
        public List<DersGunleriDto>? DersGunleri { get; set; }
    }
    public class GrupDersUpdateDto
    {
        public string? DersIsmi { get; set; }
        public DateTime Tarih { get; set; }
        public int MaxKatilimci { get; set; }
        public string? Aciklama { get; set; }
        public int? AntrenorId { get; set; } // Nullable - güncelleme yapılmayabilir
        public List<DersGunleriDto>? DersGunleri { get; set; } = new();
    }


}