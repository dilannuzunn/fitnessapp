namespace FitnessApp.Models
{
    [Table("olcumler")]
    public class Olcumler
    {
        [Key]
        [Column("olcum_id")]
        public int Id { get; set; }
        [Column("kullanici_id")]
        public int KullaniciId { get; set; }
        [Column("boy")]
        public decimal Boy { get; set; }
        [Column("kilo")]
        public decimal Kilo { get; set; }   
        [Column("tarih")]
        public DateTime Tarih { get; set; }

        [ForeignKey(nameof(KullaniciId))]
        public Kullanici Kullanici { get; set; }
    }
}