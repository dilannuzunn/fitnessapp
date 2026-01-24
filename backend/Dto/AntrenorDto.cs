using System.ComponentModel;
using System.Text.Json.Serialization;
using static FitnessApp.Enums.Enums;

namespace FitnessApp.Dto
{
    public class AntrenorDto
    {
        public int Id { get; set; }
        public string Ad { get; set; } = null!;
        public string Soyad { get; set; } = null!;
        public string Email { get; set; } = null!;
        public cinsiyet_enum? Cinsiyet { get; set; }
        public string? Telefon { get; set; }
        public rol_tipi Rol { get; set; }
        public DateTime? DogumTarihi { get; set; }
        public string? Fotograf { get; set; }
        public AntrenorBilgiDto? AntrenorBilgi { get; set; }
    }

    public class AntrenorBilgiDto
    {

        public decimal? SaatlikUcret { get; set; }
        public izin_durumu_enum İzinDurumu { get; set; }
        public int SalonId { get; set; } = 1;
        public int DeneyimYili { get; set; }
        public string? SertifikaYolu { get; set; }
        public int AylikUyeKapasitesi { get; set; }

        public List<string> Uzmanliklar { get; set; } = new List<string>();
        public List<AntrenorGunleriDto> CalismaGunleri { get; set; } = new();
    }
    public class AntrenorKalanOzelDersDto
    {
        public int AntrenorId { get; set; }
        public int AylikUyeKapasitesi { get; set; } // eskiden AylikOzelDersKapasitesi
        public int KullanilanSaat { get; set; }
        public int KalanSaat { get; set; }
    }


    public class AntrenorKisaDto
    {

        public int AntrenorId { get; set; }
        public string Ad { get; set; } = null!;
        public string Soyad { get; set; } = null!;
        public string? Fotograf { get; set; }
        public int AylikUyeKapasitesi { get; set; }
        public List<string>? Uzmanliklar { get; set; }
    }

    public class AntrenorAnasayfaDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public List<string>? Uzmanliklar { get; set; }
        public string? Fotograf { get; set; }

    }
    public class AntrenorProfilUpdateDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Telefon { get; set; }
        public string Email { get; set; }
        public DateTime? DogumTarihi { get; set; }
        public cinsiyet_enum? Cinsiyet { get; set; }

        public decimal? SaatlikUcret { get; set; }
        public int? DeneyimYili { get; set; }

        public List<String>? Uzmanlik { get; set; }
        public IFormFile? SertifikaYolu { get; set; }
        public IFormFile? FotografYolu { get; set; }
    }
    public class AdminAntrenorProfilUpdateDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Telefon { get; set; }
        public string Email { get; set; }
        public DateTime? DogumTarihi { get; set; }
        public cinsiyet_enum? Cinsiyet { get; set; }
        public izin_durumu_enum? İzinDurumu { get; set; }
        public decimal? SaatlikUcret { get; set; }
        public int? DeneyimYili { get; set; }
        public AntrenorIzinDto? Izinler { get; set; }

        public int? AylikUyeKapasitesi { get; set; }

        public List<string>? Uzmanlik { get; set; }
        public IFormFile? SertifikaYolu { get; set; }
        public IFormFile? FotografYolu { get; set; }
        public List<String> CalismaGunleri { get; set; } = new();

    }


    public class AntrenorCreateDto
    {
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Email { get; set; }
        public string Telefon { get; set; }
        public DateTime? DogumTarihi { get; set; }
        public cinsiyet_enum Cinsiyet { get; set; }

        public IFormFile? Fotograf { get; set; }
        public IFormFile sertifikaYolu { get; set; }
        public AntrenorBilgiCreateDto AntrenorBilgi { get; set; }
    }


    public class AntrenorBilgiCreateDto
    {
        public decimal SaatlikUcret { get; set; }
        public int DeneyimYili { get; set; }
        public izin_durumu_enum İzinDurumu { get; set; }
        public int SalonId { get; set; } = 1;
        public string? SertifikaYolu { get; set; }
        public int AylikUyeKapasitesi { get; set; }
        public List<string> Uzmanliklar { get; set; } = new List<string>();
        public List<string> CalismaGunleri { get; set; } = new();
    }

    public class AntrenorIzinDto
    {
        public DateTime BaslangicTarihi { get; set; }
        public DateTime BitisTarihi { get; set; }
    }

    public class AntrenorHaftalikProgramDto
    {
        public int ToplamKotaSaat { get; set; }
        public double HarcananSaat { get; set; }
        public double KalanSaat { get; set; }
        public int HaftalikDersSayisi { get; set; }
        public List<GunlukPlanDto> HaftalikTakvim { get; set; }
    }

    public class GunlukPlanDto
    {
        public DateTime Tarih { get; set; }
        public string GunAdi { get; set; }
        public List<SlotDto> Slotlar { get; set; }
    }

    public class SlotDto
    {
        public int Id { get; set; } // Müsaitlik ID'si - silme işlemi için lazım
        public TimeSpan Baslangic { get; set; }
        public TimeSpan Bitis { get; set; }
        public bool DoluMu { get; set; } = false; // Default olarak false
    }

    public class AntrenorTelafiPaneliDto
    {
        public List<TelafiDersDto> Bekleyenler { get; set; } // Üye tarih seçmedi
        public List<TelafiDersDto> Planlananlar { get; set; } // Onay bekliyor
        public List<TelafiDersDto> Tamamlananlar { get; set; } // Geçmiş/Onaylı
    }



}