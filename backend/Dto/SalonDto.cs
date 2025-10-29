using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace FitnessApp.Dto
{
    public class SalonDto
    {
        public int salon_id { get; set; }
        public string ad { get; set; } = null!;
        public string adres { get; set; } = null!;
        public string telefon { get; set; } = null!;
        public int kapasite { get; set; }
    }
}

