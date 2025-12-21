using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("bildirimkullanici")]
    public class BildirimKullanici
    {
        [Key]
        [Column("bildirim_kullanici_id")]
        public int bildirim_kullanici_id { get; set; }

        // 🔗 Bildirim FK
        [Column("bildirim_id")]
        public int bildirim_id { get; set; }

        [ForeignKey("bildirim_id")]
        public Bildirim Bildirim { get; set; } = null!;

        // 🔗 Kullanıcı FK'ler
        [Column("kullanici_id")]
        public int kullanici_id { get; set; }
        [ForeignKey("kullanici_id")]
        public Kullanici Kullanici { get; set; } = null!;

        [Column("okundu")]
        public bool okundu { get; set; } = false;

        [Column("okundugu_tarih")]
        public DateTime? okundugu_tarih { get; set; }
    }
}
