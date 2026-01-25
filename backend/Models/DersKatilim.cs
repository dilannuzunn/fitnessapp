namespace backend.Models
{
    [Table("derskatilim")]
    public class Derskatilim
    {
        [Key]
        [Column("katilim_id")]
        public int? Id { get; set; }
        [Column("ders_id")]
        public int DersId { get; set; }
        [Column("kullanici_id")]
        public int? KullaniciId { get; set; }
        [Column("katilim_tarihi")]
        public DateTime KatilimTarihi { get; set; }
        [Column("ders_tarihi")]
        public DateTime? DersTarihi { get; set; }

        [Column("iptalMi")]
        public bool IptalMi { get; set; } = false;

        public GrupDers? Ders { get; set; }
        public Kullanici? Kullanici { get; set; }

    }
}