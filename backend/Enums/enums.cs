using System.Runtime.Serialization;

namespace FitnessApp.Enums
{
    public class Enums
    {

        public enum zorluk_tipi { kolay, orta, zor }
        public enum rol_tipi { uye, antrenor, admin }
        public enum odeme_tipi_enum { banka, kredi_karti }
        public enum randevu_tur_enum { ozel, grup }
        public enum randevu_durum_enum { beklemede, onaylandi, iptal }
        public enum cinsiyet_enum { erkek, kadin }
        public enum giris_durum_enum { giris, cikis }
        public enum abonelik_durum_enum { aktif, pasif }
        public enum izin_durumu_enum { izinli, calisiyor }
        public enum ders_durum_enum { planlandi, tamamlandi }

    }
}