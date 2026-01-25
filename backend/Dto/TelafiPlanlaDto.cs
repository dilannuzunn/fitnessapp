namespace FitnessApp.Dto
{
    public class TelafiPlanlaDto
    {
        public int TelafiId { get; set; }
        public int AntrenorId { get; set; }
        public int UyeId { get; set; } = 1;
        public DateTime BaslangicZamani { get; set; }
        public DateTime BitisZamani { get; set; }
    }
}
