using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace FitnessApp.Models
{
    [Table("salon")]
    public class Salon
    {
        [Key]
        [Column("salon_id")]
        public int salon_id { get; set; }

        [Required]
        [Column("ad")]
        public string ad { get; set; } = null!;

        [Required]
        [Column("adres")]
        public string adres { get; set; } = null!;

        [Required]
        [Column("telefon")]
        public string telefon { get; set; } = null!;

        [Required]
        [Column("kapasite")]
        public int kapasite { get; set; }

        [Required]
        [Column("aktif_uye_sayisi")]
        public int aktif_uye_sayisi { get; set; }

        [Required]
        [Column("token")]
        public Guid Qr_kod { get; set; }

        [Column("qr_kod")]
        public string? qr_foto { get; set; }

        [Column("aciklama")]
        public string? aciklama { get; set; }

        [Column("calisma_saati_baslangic")]
        public TimeSpan CalismaSaatiBas { get; set; }
        [Column("calisma_saati_bitis")]
        public TimeSpan CalismaSaatiBit { get; set; }

        [Column("web_sitesi")]
        public string? web_sitesi { get; set; }

        [Column("e_posta")]
        public string? e_posta { get; set; }

        // 🔗 İlişki
        [JsonIgnore]
        public ICollection<Paket> paketler { get; set; } = new List<Paket>();
        public ICollection<SalonOzellikRel> salonOzellikleri { get; set; }
    }
    [Table("salon_ozellikleri")]
    public class SalonOzellik
    {
        [Column("ozellik_id")]
        public int OzellikId { get; set; }
        [Column("ad")]
        public string Ad { get; set; }
        [JsonIgnore]
        public ICollection<SalonOzellikRel> salonlar { get; set; }
    }
    [Table("salon_ozellik_rel")]
    public class SalonOzellikRel
    {
        [Column("salon_id")]
        public int SalonId { get; set; }
        public Salon salon { get; set; }

        [Column("ozellik_id")]
        public int OzellikId { get; set; }
        public SalonOzellik ozellik { get; set; }
    }


}
