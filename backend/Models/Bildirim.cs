using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("bildirimler")]
    public class Bildirim
    {
        [Key]
        [Column("bildirim_id")]
        public int bildirim_id { get; set; }

        [Column("baslik")]
        [MaxLength(150)]
        public string baslik { get; set; } = null!;

        [Column("mesaj")]
        public string mesaj { get; set; } = null!;


          public DateTime olusturulma_tarihi { get; set; }
        public TimeSpan olusturulma_saati { get; set; }

        // Navigation
        public ICollection<BildirimKullanici> BildirimKullanicilar { get; set; }
            = new List<BildirimKullanici>();
    }
}
