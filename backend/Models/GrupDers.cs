using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System;
using System.Collections.Generic;
using fitnessApp.Models;

namespace FitnessApp.Models
{
    [Table("grupdersleri")]
    public class GrupDers
    {
        [Key]
        [Column("grupders_id")] 
        public int GrupDersId { get; set; }

        [Column("tarih")]
        public DateTime Tarih { get; set; }

        [Column("saat")]
        public TimeSpan Saat { get; set; }

        [Column("max_katilimci")]
        public int MaxKatilimci { get; set; }

        [Column("aciklama")]
        public string? Aciklama { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        [Column("updated_at")]
        public DateTime UpdatedAt { get; set; } = DateTime.Now;
        public ICollection<DersGunleri> DersGunleri { get; set; } = new List<DersGunleri>();
        public ICollection<DersAntrenor> DersAntrenor { get; set; }
    }
}