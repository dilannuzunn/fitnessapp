namespace fitneessapp.Models
{
    [Table("antrenorcalismagunleri")]
    public class AntrenorCalismaGunleri
    {
        [Key]
        [Column("calisma_id")]
        public int Id { get; set; }
        [Column("antrenor_id")]
        public int AntrenorId { get; set; }
        [Column("gun")]
        public string Gun { get; set; }
        [Column("dolu")]
        public bool Dolu { get; set; }
    }
}