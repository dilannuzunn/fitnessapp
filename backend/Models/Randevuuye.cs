using System.Text.Json.Serialization;
using FitnessApp.Models;

namespace fitnessApp.Models
{
    [Table("randevuuye")]
    public class Randevuuye
    {
        [Column("randevu_id")]
        public int RandevuId { get; set; }
        [Column("uye_id")]
        public int UyeId { get; set; }
        [JsonIgnore]
        public Randevular? Randevu { get; set; }
        [JsonIgnore]
        public Kullanici? Uye { get; set; }
    }

}