namespace backend.Dto;

public class MusaitlikEkleDto
{
    public DateTime Tarih { get; set; }
    public TimeSpan BaslangicSaati { get; set; }
    public TimeSpan BitisSaati { get; set; }
}
public class GunBazliSorguDto
{
    public int AntrenorId { get; set; }
    public List<string> SecilenGunler { get; set; } // Örn: ["Pazartesi", "Çarşamba"]
}

public class GunlukProgramDto
{
    public string GunAdi { get; set; }
    public DateTime Tarih { get; set; }
    public List<SlotBilgiDto> Slotlar { get; set; }
}

public class SlotBilgiDto
{
    public int MusaitlikId { get; set; }
    public TimeSpan Baslangic { get; set; }
    public TimeSpan Bitis { get; set; }
    public bool DoluMu { get; set; }
}