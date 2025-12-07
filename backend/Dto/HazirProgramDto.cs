using System.Collections.Generic;

namespace FitnessApp.Dto
{
    public class HazirProgramDto
    {
        public string ProgramAdi { get; set; } = null!;
        public int AntrenorId { get; set; }
        public List<int> HareketIds { get; set; } = new List<int>();
    }
}
