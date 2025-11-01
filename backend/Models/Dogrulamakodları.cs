namespace FitnessApp.Models
{
    [Table("dogrulamakodlari")]
    public class Dogrulamakodlari
    {
        [Key]
        public int kod_id { get; set; }

        [Required, MaxLength(150)]
        public string email { get; set; }

        [Required, MaxLength(6)]
        public string kod { get; set; }

        public DateTime olusturma_zamani { get; set; } = DateTime.UtcNow;

        public DateTime bitis_zamani { get; set; }

        public bool kullanildi { get; set; } = false;
    }
}