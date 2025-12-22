using FitnessApp.Models;
namespace FitnessApp.Models
{
    [Table("sohbet_gecmisi")]
    public class SohbetMesaj
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }
        [Column("kullanici_id")]
        public int KullaniciId { get; set; }
        [Column("role")]
        public string Role { get; set; }
        [Column("icerik")]
        public string Icerik { get; set; }
        [Column("tarih")]
        public DateTime tarih { get; set; } = DateTime.Now;

        public Kullanici Kullanici { get; set; }
    }
}