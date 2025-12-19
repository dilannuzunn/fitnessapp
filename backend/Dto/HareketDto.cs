using System.Text.Json.Serialization;
namespace FitnessApp.Dto
{
    public class HareketDto
    {
        [JsonIgnore]
        public int HareketId { get; set; }
        public string HareketAdi { get; set; } = null!;
        public List<string> KategoriAdlari { get; set; } = new();
        public string ZorlukSeviyesi { get; set; } = null!; // Enum string olarak
        public string? HareketMedia { get; set; }
    }
}