using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("ders_gunleri")]
    public class DersGunleri
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("grup_ders_id")]
        public int GrupDersId { get; set; }

        [Column("ders_id")]
        public int DersId { get; set; }

        [Column("gun")]
        public string? Gun { get; set; }

        [Column("baslangic_saati")]
        public TimeSpan BaslangicSaati { get; set; }

        [Column("bitis_saati")]
        public TimeSpan BitisSaati { get; set; }

        // Navigation Properties
        [ForeignKey("GrupDersId")]
        public GrupDers? GrupDers { get; set; }

        [ForeignKey("DersId")]
        public Dersler? Ders { get; set; }

    }
}