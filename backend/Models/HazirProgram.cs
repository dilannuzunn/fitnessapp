using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FitnessApp.Models
{
    [Table("hazir_programlar")]
    public class HazirProgram
    {
        [Key]
        [Column("program_id")]
        public int ProgramId { get; set; }

        [Column("antrenor_id")]
        public int AntrenorId { get; set; }

        [Column("program_adi")]
        public string ProgramAdi { get; set; } = null!;

        [Column("olusturulma_tarihi")]
        public DateTime OlusturulmaTarihi { get; set; } = DateTime.UtcNow;

        // Navigation Property: Hazır programın hareketleri
        public ICollection<HazirProgramHareket> Hareketler { get; set; } = new List<HazirProgramHareket>();
    }
}
