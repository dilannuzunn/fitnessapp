namespace FitnessApp.Models
{
    public class KuponLimit
    {
        [Key]
        [Column("id")]
        public int kupon_id { get; set; }
        [Column("limit_sayi")]
        public int limit_sayi { get; set; }
    }
}