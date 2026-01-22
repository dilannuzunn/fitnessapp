using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace backend.Models
{
    [Table("paketler")]
    public class Paket
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        [Column("paket_id")]
        public int paket_id { get; set; }
        [Required]
        [Column("salon_id")]
        public int salon_id { get; set; } // sadece ID gönderilecek

        [Required]
        [Column("paket_adi")]
        public string paket_adi { get; set; } = string.Empty;

        [Required]
        [Column("paket_detayi")]
        public string paket_detayi { get; set; } = string.Empty;

        [Column("fiyat")]
        public decimal fiyat { get; set; }

        [Column("sure_gun")]
        public int sure_gun { get; set; }

        [Column("ozel_ders_hakki")]
        public int ozel_ders_hakki { get; set; }

        [Column("populer")]
        public bool PopulerMi { get; set; }

        [ForeignKey("salon_id")]
        [JsonIgnore] // POST/PUT sırasında salon nesnesini göndermeye gerek yok
        public Salon? salon { get; set; }
    }
    [Table("paket_ozellikleri")]
    public class PaketOzellik
    {
        [Key]
        [Column("ozellik_id")]
        public int OzellikId { get; set; }
        [Column("ozellik_adi")]
        public string OzellikAdi { get; set; }

    }
    [Table("paket_ozellik_atama")]
    public class PaketOzellikAtama
    {

        [Column("paket_id")]
        public int paket_id { get; set; }

        [Column("ozellik_id")]
        public int ozellik_id { get; set; }

        public Paket Paket { get; set; }
        public PaketOzellik Ozellik { get; set; }

    }


}
