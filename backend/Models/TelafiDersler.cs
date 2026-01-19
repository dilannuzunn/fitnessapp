namespace backend.Models
{
    [Table("telafi_dersler")]
    public class TelafiDersler
    {
        [Key]
        [Column("id")]
        public int TelafiDerslerId { get; set; }
        [Column("uye_id")]
        public int UyeId { get; set; }
        [Column("ders_id")]
        public int DersId { get; set; }
        [Column("son_kullanim_suresi")]
        public DateTime SonKullanimSuresi { get; set; }
        [Column("kullanildi_mi")]
        public bool kullanildiMi { get; set; } = false;
        [Column("olusturma_tarihi")]
        public DateTime OlusturmaTarihi { get; set; }

        public virtual Kullanici Uye { get; set; }
        public virtual Randevular Ders { get; set; }
    }
}