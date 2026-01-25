namespace FitnessApp.Dto
{

    public class TelafiDersDto
    {
        public int TelafiId { get; set; }
        public string UyeAdSoyad { get; set; }
        public string? DersTuru { get; set; }


        public DateTime? IptalTarihi { get; set; }
        public string? IptalSaati { get; set; }
        public int? YeniRandevuId { get; set; }
        public DateTime? YeniTarih { get; set; }
        public string? YeniSaat { get; set; }

        // Geçerlilik ve Durum Bilgileri
        public DateTime SonKullanimTarihi { get; set; }
        public bool KullanildiMi { get; set; }
    }
}