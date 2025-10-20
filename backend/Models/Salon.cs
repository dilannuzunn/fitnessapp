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
        public string ad { get; set; } = null!;  // null uyarısını bastırır

        [Required]
        [Column("adres")]
        public string adres { get; set; } = null!;

        [Required]
        [Column("telefon")]
        public string telefon { get; set; } = null!;

        [Required]
        [Column("kapasite")]
        public int kapasite { get; set; }

        public ICollection<Paket> paketler { get; set; } = new List<Paket>();
    }
}
