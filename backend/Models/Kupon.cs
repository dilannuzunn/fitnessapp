using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("kuponlar")]
    public class Kupon
    {
        [Key]
        [Column("kupon_id")]
        public int KuponId { get; set; }

        [Column("kullanici_id")]
        public int KullaniciId { get; set; }

        [ForeignKey("KullaniciId")]
        public Kullanici Kullanici { get; set; }

        [Column("kupon_kodu")]
        public string KuponKodu { get; set; }

        [Column("baslangic_tarihi")]
        public DateTime BaslangicTarihi { get; set; }

        [Column("bitis_tarihi")]
        public DateTime BitisTarihi { get; set; }

        [Column("aktif")]
        public bool Aktif { get; set; }

        [Column("olusturma_tarihi")]
        public DateTime OlusturmaTarihi { get; set; }
    }
}
