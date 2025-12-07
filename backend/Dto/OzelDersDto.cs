namespace FitnessApp.Dto
{
    public class OzelDersDto
    {
        public int Id { get; set; }
        public int UyeId { get; set; }
        public DateTime DersTarihi { get; set; }
        public TimeSpan DersSaati { get; set; }
        public int SureDakika { get; set; }
        public string Hedef { get; set; }
        public DateTime OlusturulmaTarihi { get; set; }
        public string DersAdi { get; set; }

        // enum string olarak
        public string DersDurum { get; set; }
    }
}
