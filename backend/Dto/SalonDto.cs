using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace FitnessApp.Dto
{
    public class SalonDto
    {
        public int SalonId { get; set; }
        public string ad { get; set; } = null!;
        public string Adres { get; set; } = null!;
        public string Telefon { get; set; } = null!;
        public int Kapasite { get; set; }
        public List<String> OzellikAdlari{ get; set; } 
    }
}

