namespace FitnessApp.Models
{
    public class Hareket
    {
        public int hareket_id { get; set; }
        public string hareket_adi { get; set; } = string.Empty;
        public string hareket_media { get; set; } = string.Empty;
        public string kategori { get; set; } = string.Empty;
        public string zorluk_seviyesi { get; set; } = string.Empty;
    }
}
