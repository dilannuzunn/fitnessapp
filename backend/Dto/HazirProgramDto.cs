using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace FitnessApp.Dto
{
    public class HazirProgramDto
    {
        public string ProgramAdi { get; set; } = null!;
        [JsonIgnore]
        public int KullaniciId { get; set; }
        public List<int> HareketIds { get; set; } = new List<int>();
    }
}
