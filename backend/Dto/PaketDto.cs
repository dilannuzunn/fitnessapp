namespace FitnessApp.Dto
{
    public class PaketDto
    {
        public int salon_id { get; set; }
        public string paket_adi { get; set; }
        public string paket_detayi { get; set; }
        public decimal fiyat { get; set; }
        public int sure_gun { get; set; }

        public bool populer { get; set; }

        public List<string> ozellikler { get; set; }
    }
}