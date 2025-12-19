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
        public string? Aciklama { get; set; }
        public TimeSpan CalismaBaslangicSaati { get; set; }
        public TimeSpan CalismaBitisSaati { get; set; }

        public string? Web_sitesi { get; set; }
        public string? E_posta { get; set; }

        public List<String>? OzellikAdlari{ get; set; } 
    }
}

