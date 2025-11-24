namespace FitnessApp.Models
{
    [Table("dersler")]
    public class Dersler
    {
        [Key]
        [Column("ders_id")]
        public int DersId { get; set; }
        [Column("ders_adi")]
        public string? DersAdi { get; set; }
        [Column("kapasite")]
        public int Kapasite { get; set; }
        public ICollection<DersAntrenor> DersAntrenorList { get; set; } = new List<DersAntrenor>();

    }

    [Table("dersantrenor")]
    public class DersAntrenor
    {
        [Column("ders_id")]
        public int DersId { get; set; }
        [Column("antrenor_id")]
        public int AntrenorId { get; set; }

        public Dersler? Dersler { get; set; }
        public Kullanici? Antrenor { get; set; }
    }
    [Table("ders_gunleri")]
    public class DersGunleri
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }
        [Column("ders_id")]
        public int DersId { get; set; }
        [Column("gun")]
        public string? Gun { get; set; }
        [Column("baslangic_saati")]
        public TimeSpan BaslangicSaati { get; set; }
        [Column("bitis_saati")]
        public TimeSpan BitisSaati { get; set; }
        [ForeignKey("DersId")]
        public Dersler? Dersler { get; set; }
    }

}
