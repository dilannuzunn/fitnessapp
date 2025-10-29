using System;
using FitnessApp.Models;
using static FitnessApp.Enums.Enums;
using System.Text.Json.Serialization;

public class Randevular
{
    public int randevu_id { get; set; }
    public int antrenor_id { get; set; }
    public DateTime baslangic_zamani { get; set; }
    public DateTime bitis_zamani { get; set; }

    [JsonConverter(typeof(JsonStringEnumConverter))]
    public randevu_tur_enum tur { get; set; }

    [JsonConverter(typeof(JsonStringEnumConverter))]
    public randevu_durum_enum durum { get; set; }

    public DateTime olusturma_tarihi { get; set; }
    public Kullanici? Antrenor { get; set; }
}
