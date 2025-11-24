namespace FitnessApp.Dto
{
    public class GrupDersDto
    {
        [Required]
        public string DersAdi { get; set; }

        [Required]
        public TimeSpan BaslangicSaati { get; set; }

        [Required]
        public TimeSpan BitisSaati { get; set; }

        [Required]
        public int AntrenorId { get; set; }

        [Required]
        public List<string> Gunler { get; set; } = new List<string>();

        [Required]
        public int Kapasite { get; set; }
    }
}