using fitnessApp.Models;
using static FitnessApp.Enums.Enums;


namespace FitnessApp.Models
{
    public class Randevular
    {
        public int randevu_id { get; set; }
        public int antrenor_id { get; set; }
        public DateTime baslangic_zamani { get; set; }
        public DateTime bitis_zamani { get; set; }
        public randevu_tur_enum tur { get; set; }
        public randevu_durum_enum durum { get; set; }

        public DateTime olusturma_tarihi { get; set; }
        public Kullanici? Antrenor { get; set; }
        public Randevuuye Randevuuye { get; set; }
    }

}

