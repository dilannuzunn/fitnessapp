using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("dogrulamakodlari")]
    public class Dogrulamakodlari
    {
        [Key]
        [Column("kod_id")]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int kod_id { get; set; }

        [Required, MaxLength(150)]
        [Column("email")]
        public string email { get; set; }

        [Required, MaxLength(6)]
        [Column("kod")]
        public string kod { get; set; }

        [Column("olusturma_zamani")]
        public DateTime olusturma_zamani { get; set; }

        [Column("bitis_zamani")]
        public DateTime bitis_zamani { get; set; }

        [Column("kullanildi")]
        public bool kullanildi { get; set; }
    }
}
