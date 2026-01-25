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
        [Column("yeni_randevu_id")]
        public int? YeniRandevuId { get; set; } 
        [Column("son_kullanim_süresi")]
        public DateTime SonKullanimSuresi { get; set; }
        [Column("oluşturulma_zamani")]
        public DateTime OlusturmaTarihi { get; set; }
        [Column("kullanildi_mi")]
        public bool KullandildiMi { get; set; }
 [ForeignKey("UyeId")]
        public virtual Kullanici? Uye { get; set; }
        [ForeignKey("DersId")]
        public virtual Randevular? OrijinalDers { get; set; }
         

        [ForeignKey("YeniRandevuId")]
        public virtual Randevular? YeniRandevu { get; set; }
    }
}