using static FitnessApp.Enums.Enums;

namespace FitnessApp.Dto
{
public class AntrenorCreateDto
    {
    public string Ad { get; set; } = null!;
    public string Soyad { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Telefon { get; set; } = null!;
    public rol_tipi Rol { get; set; } = rol_tipi.antrenor;
    public DateTime? DogumTarihi { get; set; }
    public DateTime? KayitTarihi { get; set; }
    public AntrenorBilgiCreateDto AntrenorBilgi { get; set; } = new AntrenorBilgiCreateDto();
}

public class AntrenorBilgiCreateDto
{
    public string? Uzmanlik { get; set; }
    public decimal? SaatlikUcret { get; set; }
    public string? Fotograf { get; set; }
}
}