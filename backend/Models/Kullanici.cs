using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Models;
public class Kullanici
{
    [Key]
    public int kullanici_id { get; set; }

    [Required, MaxLength(100)]
    public string email { get; set; } = null!;

    [Required, MaxLength(50)]
    public string ad { get; set; } = null!;

    [Required, MaxLength(50)]
    public string soyad { get; set; } = null!;

    public cinsiyet_enum cinsiyet { get; set; }
    public DateTime? dogum_tarihi { get; set; }

    [Required, MaxLength(20)]
    public string telefon { get; set; } = null!;
    public rol_tipi rol { get; set; }
    public DateTime kayit_tarihi { get; set; } = DateTime.Now;
    public Guid token { get; set; } = Guid.NewGuid();
    public string? myqr { get; set; }
    [Column("gelme_sayisi")]
    public int gelme_sayisi { get; set; }
    public AntrenorBilgi? antrenorbilgi { get; set; }
    public ICollection<Randevular> randevular { get; set; }

}
