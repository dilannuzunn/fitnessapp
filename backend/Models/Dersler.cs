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
    // DersGunleri tanımı ayrı bir dosyada (`DersGunleri.cs`) bulunduğu için
    // burada tekrar tanımlanmaması gerekiyor. Fazlalık tanım kaldırıldı.
}
