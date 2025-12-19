namespace FitnessApp.Models
{
    [Table("hareket_kategori")]
    public class HareketKategori
    {
        [Key]
        [Column("hareket_id")]
        public int HareketId { get; set; }
        public Hareket Hareket { get; set; } = null!;
        [Column("kategori_id")]
        public int KategoriId { get; set; }
        public Kategori Kategori { get; set; } = null!;
    }
}