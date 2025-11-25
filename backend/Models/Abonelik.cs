using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Models
{
    [Table("abonelikler")]
    public class Abonelik
    {
        [Key]
        [Column("abonelik_id")]
        public int AbonelikId { get; set; }

        [Column("kullanici_id")]
        public int KullaniciId { get; set; }

        [Column("paket_id")]
        public int PaketId { get; set; }

        [Column("baslangic_tarihi")]
        public DateTime BaslangicTarihi { get; set; }

        [Column("bitis_tarihi")]
        public DateTime BitisTarihi { get; set; }

        [Column("durum")]
        [StringLength(50)]
        public  abonelik_durum_enum durum { get; set; }

        [ForeignKey("KullaniciId")]
        public Kullanici? Kullanici { get; set; }

        [ForeignKey("PaketId")]
        public Paket? Paket { get; set; }
    }
}
