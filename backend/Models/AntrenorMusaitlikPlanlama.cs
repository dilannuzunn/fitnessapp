namespace backend.Models
{
    [Table("antrenor_musaitlik_planlama")]
    public class AntrenorMusaitlikPlanlama
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("antrenor_id")]
        public int AntrenorId { get; set; }

        [Column("tarih")]
        public DateTime Tarih { get; set; } // Veritabanında DATE tipindedir

        [Column("baslangic_saati")]
        public TimeSpan BaslangicSaati { get; set; } // Veritabanında TIME tipindedir

        [Column("bitis_saati")]
        public TimeSpan BitisSaati { get; set; } // Veritabanında TIME tipindedir

        // Navigation Property: Antrenör bilgilerine erişim için
        [ForeignKey("AntrenorId")]
        public virtual Kullanici Antrenor { get; set; }
    }
}