using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace FitnessApp.Models
{
    public class AntrenorBilgi
    {
        [Key, ForeignKey("kullanici")]
        public int antrenor_id { get; set; } // PK ve FK aynı

        [MaxLength(100)]
        public string? uzmanlik { get; set; }

        [Column(TypeName = "numeric(10,2)")]
        public decimal? saatlik_ucret { get; set; }

        public string? fotograf { get; set; }

        // Navigation property
        [JsonIgnore]
        public Kullanici kullanici { get; set; }
    }
}