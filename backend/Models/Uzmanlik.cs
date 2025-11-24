namespace FitnessApp.Models
{
    [Table("uzmanliklar")]
    public class Uzmanlik
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        [Column("uzmanlik_id")]
        public int UzmanlikId { get; set; }

        [Required]
        [Column("adi")]
        public string Adi { get; set; } = null!;

         public ICollection<AntrenorUzmanlik> AntrenorUzmanliklar { get; set; } = new List<AntrenorUzmanlik>();
    }

    [Table("antrenor_uzmanlik")]
    public class AntrenorUzmanlik
    {
        [Column("antrenor_id")]
        public int AntrenorId { get; set; }

        [Column("uzmanlik_id")]
        public int UzmanlikId { get; set; }

        public AntrenorBilgi? AntrenorBilgi { get; set; }
        public Uzmanlik? Uzmanlik { get; set; }
    }
}
    