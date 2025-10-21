using System.Runtime.Serialization;

namespace FitnessApp.Enums
{
    public class Enums
    {

        public enum zorluk_tipi { kolay, orta, zor }

        public enum rol_tipi
        {
            [EnumMember(Value = "uye")]
            uye,

            [EnumMember(Value = "antrenor")]
            antrenor,

            [EnumMember(Value = "admin")]
            admin
        }


        public enum odeme_tipi_enum { banka, kredi_karti }
        public enum randevu_tur_enum { özel, grup }
        public enum randevu_durum_enum { beklemede, onaylandı, iptal }
    }
}