using static FitnessApp.Enums.Enums;
namespace FitnessApp.Models
{

    public class Hareket
    {
        public int hareket_id { get; set; }
        public string hareket_adi { get; set; } = null!;
        public string? kategori { get; set; }

        public zorluk_tipi zorluk_seviyesi { get; set; }
public ICollection<HazirProgramHareket> HazirProgramlar { get; set; } = new List<HazirProgramHareket>();
        public string? hareket_media { get; set; }
    }
}