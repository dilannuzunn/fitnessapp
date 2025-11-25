using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using static FitnessApp.Enums.Enums;

namespace  FitnessApp.Models
{
    [Table("salongiriscikis")]
    public class SalonGirisCikis
    {
        [Key]
        [Column("giris_id")]
        public int GirisId { get; set; }

        [Column("salon_id")]
        public int SalonId { get; set; }

        [Column("kullanici_id")]
        public int KullaniciId { get; set; }

        [Column("giris_zamani")]
        public DateTime GirisZamani { get; set; }

        [Column("cikis_zamani")]
        public DateTime? CikisZamani { get; set; }

        [Column("durum")]
        [StringLength(50)]
        public giris_durum_enum Durum { get; set; }

         public Kullanici Kullanici { get; set; }
    }
}
