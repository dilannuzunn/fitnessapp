namespace FitnessApp.Models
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

        public GrupDers? Ders { get; set; }
        public Kullanici? Kullanici { get; set; }

    }
}