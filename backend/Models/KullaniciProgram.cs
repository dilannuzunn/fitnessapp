using FitnessApp.Models;

namespace FitnessApp.Models
{
    [Table("kullanici_program")]
    public class KullaniciProgram
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("kullanici_id")]
        public int KullaniciId { get; set; }

        [Column("program_id")]
        public int ProgramId { get; set; }

        public Kullanici Kullanici { get; set; }
        public HazirProgram Program { get; set; }
    }
}