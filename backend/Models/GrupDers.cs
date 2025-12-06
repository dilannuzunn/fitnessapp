using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System;
using System.Collections.Generic; 

namespace FitnessApp.Models
{
    [Table("grupdersleri")]
    public class GrupDers
    {
        [Key]
        [Column("grupders_id")] // Birincil Anahtar (Primary Key): PostgreSQL'de kullanılan ad
        public int GrupDersId { get; set; }

        [Column("ders_id")] // Yabancı Anahtar (Foreign Key): Dersler tablosunun PK'sına işaret eden kolon
        public int DersId { get; set; }

        [Column("tarih")]
        public DateTime Tarih { get; set; }

        [Column("saat")]
        public TimeSpan Saat { get; set; }

        [Column("max_katilimci")]
        public int MaxKatilimci { get; set; }

        [Column("aciklama")]
        public string? Aciklama { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        
        // Dersler ile ilişki: DersId'yi FK olarak açıkça kullanır
        [ForeignKey("DersId")]
        public Dersler? Ders { get; set; } 
        
        // DersGunleri ile ilişkili koleksiyon
        public ICollection<DersGunleri> DersGunleri { get; set; } = new List<DersGunleri>();
    }
}