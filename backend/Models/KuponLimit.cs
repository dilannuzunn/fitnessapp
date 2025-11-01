namespace FitnessApp.Models
{
    public class KuponLimit
    {
        [Key]
        [Column("limit_id")]
        public int LimitId { get; set; }
        [Column("max_gelme_sayisi")]
        public int LimitGün { get; set; }
        [Column("ek_sure")]
        public int EkSüre { get; set; }
    }
}