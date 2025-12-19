using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("antrenorcalismagunleri")]
    public class AntrenorCalismaGunleri
    {
        [Key]
        [Column("calisma_id")]
        public int CalismaId { get; set; }

        [Column("antrenor_id")]
        public int AntrenorId { get; set; }

        [Column("gun")]
        public string Gun { get; set; } = null!;

        [Column("dolu")]
        public bool Dolu { get; set; }

        [ForeignKey("AntrenorId")]
        public AntrenorBilgi AntrenorBilgi { get; set; } = null!;
    }
}
