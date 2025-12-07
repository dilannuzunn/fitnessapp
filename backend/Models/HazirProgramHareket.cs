using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System;
namespace FitnessApp.Models
{
    [Table("hazir_program_hareketler")]
    public class HazirProgramHareket
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("program_id")]
        public int ProgramId { get; set; }

        [Column("hareket_id")]
        public int HareketId { get; set; }

        // Navigation Properties
        [ForeignKey("ProgramId")]
        public HazirProgram? HazirProgram { get; set; }

        [ForeignKey("HareketId")]
        public Hareket? Hareket { get; set; } // senin hareketler tablosu ile ilişki
    }
}
