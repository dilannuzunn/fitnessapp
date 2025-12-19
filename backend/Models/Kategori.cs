namespace FitnessApp.Models
{
    [Table("kategori")]
    public class Kategori
    {
        [Key]
        [Column("kategori_id")]
        public int KategoriId { get; set; }
        [Column("kategori_adi")]
        public string KategoriAdi { get; set; } = null!;

        public ICollection<HareketKategori> KategoriHareketler { get; set; }= new List<HareketKategori>();
    }
}