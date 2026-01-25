using static FitnessApp.Enums.Enums;

namespace backend.Models
{
    [Table("randevular")]
    public class Randevular
    {
        [Key]
        [Column("randevu_id")]
        
        public int RandevuId { get; set; }
        [Column("uye_id")]
        public int UyeId { get; set; }
        [Column("antrenor_id")]
        public int AntrenorId { get; set; }
        [Column("baslangic_zamani")]
        public DateTime BaslangicZamani { get; set; }
        [Column("bitis_zamani")]
        public DateTime BitisZamani { get; set; }
        [Column("tur")]
        public randevu_tur_enum Tur { get; set; }
        [Column("durum")]
        public randevu_durum_enum Durum { get; set; }
        [Column("olusturma_tarihi")]
        public DateTime OlusturmaTarihi { get; set; }
        public Kullanici? Antrenor { get; set; }
        public Randevuuye Randevuuye { get; set; }
    }

}

