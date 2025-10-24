using System.ComponentModel;
using System.Text.Json.Serialization;

namespace FitnessApp.Dto
{
public class KullaniciDto
    {
    public int Id { get; set; }
    public string Ad { get; set; } = null!;
    public string Soyad { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Telefon { get; set; } = null!;
    [DefaultValue("antrenor")]
    public string Rol { get; set; } = "antrenor";
    public DateTime? DogumTarihi { get; set; }
    public AntrenorBilgiDto? AntrenorBilgi { get; set; }
}
public class AntrenorBilgiDto
{
    public string? Uzmanlik { get; set; }
    public decimal? SaatlikUcret { get; set; }
    public string? Fotograf { get; set; }
}
}