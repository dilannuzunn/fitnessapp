using System.Text.Json.Serialization;
using static FitnessApp.Enums.Enums;

namespace backend.Models
{
    [Table("antrenorbilgi")]
    public class AntrenorBilgi
    {
        [Key, ForeignKey("kullanici")]

        public int antrenor_id { get; set; }
        public virtual ICollection<AntrenorCalismaGunleri> AntrenorCalismaGunleri { get; set; } = new List<AntrenorCalismaGunleri>();

        [Column(TypeName = "numeric(10,2)")]
        public decimal? saatlik_ucret { get; set; }
        public izin_durumu_enum izin_durumu { get; set; }

        public int salon_id { get; set; }
        public int deneyim_yili { get; set; }
        public int aylik_uye_kapasitesi { get; set; }
        public string? sertifika_yolu { get; set; }

        
        [JsonIgnore]
        public Kullanici kullanici { get; set; }

        public ICollection<AntrenorUzmanlik>? AntrenorUzmanliklar { get; set; }
        public virtual ICollection<AntrenorIzin> AntrenorIzinler { get; set; } = new List<AntrenorIzin>();

        
    }
}