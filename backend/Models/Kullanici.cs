using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using fitnessApp.Models;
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
    public string ad { get; set; } 

    [Required, MaxLength(50)]
    public string soyad { get; set; } 
    public cinsiyet_enum? cinsiyet { get; set; }
    public DateTime? dogum_tarihi { get; set; }
    public string? telefon { get; set; } 
    [Column("acil_durum_telefon")]
    public string? AcilDurumTel { get; set; }
    public rol_tipi rol { get; set; }
    public DateTime kayit_tarihi { get; set; } = DateTime.Now;
    public Guid token { get; set; } 
    public string? myqr { get; set; }
    [Column("gelme_sayisi")]
    public int gelme_sayisi { get; set; }
    [Column("fotograf")]
    public string? Fotograf { get; set; }

    [Column("notlar")]
    public string? Notlar { get; set; }
    public AntrenorBilgi? antrenorbilgi { get; set; }
    public ICollection<Randevular> randevular { get; set; }

    public ICollection<DersAntrenor> Dersler { get; set; }

    public ICollection<Abonelik> Abonelikler { get; set; }
    public List<Olcumler> Olcumler { get; set; }



}
