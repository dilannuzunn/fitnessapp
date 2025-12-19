using FitnessApp.Models;

namespace FitnessApp.Models
{
    [Table("dersantrenor")]
    public class DersAntrenor
    {

        [Column("ders_id")]
        public int DersId { get; set; }
        [ForeignKey(nameof(DersId))]
        public GrupDers? GrupDers { get; set; } = null!;
        [Column("antrenor_id")]
        public int AntrenorId { get; set; }
        [ForeignKey(nameof(AntrenorId))]
        public Kullanici? Antrenor { get; set; } = null!;


    }
}