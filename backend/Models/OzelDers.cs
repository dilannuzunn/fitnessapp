using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("ozeldersler")]
    public class OzelDers
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("uye_id")]
        public int UyeId { get; set; }

        [Column("ders_tarihi")]
        public DateTime DersTarihi { get; set; }

        [Column("ders_saati")]
        public TimeSpan DersSaati { get; set; }

        [Column("sure_dakika")]
        public int SureDakika { get; set; }

        [Column("hedef")]
        public string Hedef { get; set; }

        [Column("olusturulma_tarihi")]
        public DateTime OlusturulmaTarihi { get; set; }

        [Column("ders_adi")]
        public string DersAdi { get; set; }

        // ENUM alanı → PostgreSQL ders_durum_enum
        [Column("ders_durum", TypeName = "ders_durum_enum")]
        public string DersDurum { get; set; }
    }
}
