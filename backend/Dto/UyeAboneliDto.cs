namespace FitnessApp.Dto
{
    public class UyeAbonelikDetayDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }

        public string PaketAdi { get; set; }
        public string PaketDetayi { get; set; }
        public decimal Fiyat { get; set; }
        public int PaketSuresiGun { get; set; }

        public DateTime Baslangic { get; set; }
        public DateTime Bitis { get; set; }
        public int KalanGun { get; set; }
        public string Durum { get; set; }

        public int GelmeSayisi { get; set; }

        public List<string> Ozellikler { get; set; }
        
        public int? AylikOzelDersSaati { get; set; }
    }
}