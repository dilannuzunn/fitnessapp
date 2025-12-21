namespace FitnessApp.Dto;
public class BildirimDto
{
    public int bildirim_kullanici_id { get; set; }

    public string baslik { get; set; } = null!;
    public string mesaj { get; set; } = null!;
     public DateTime olusturulma_tarihi { get; set; }
     public TimeSpan olusturulma_saati { get; set; }


    public bool okundu { get; set; }
    public DateTime? okundugu_tarih { get; set; }
}
