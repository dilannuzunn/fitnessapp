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
    public List<string>? SecilenGunler { get; set; } // Örn: ["Pazartesi", "Çarşamba"]
}

public class GunlukProgramDto
{
    public string? GunAdi { get; set; }
    public DateTime Tarih { get; set; }
    public List<AntrenorMusaitlikSlotDto>? Slotlar { get; set; }
}

public class SlotBilgiDto
{
    public int MusaitlikId { get; set; }
    public TimeSpan Baslangic { get; set; }
    public TimeSpan Bitis { get; set; }
    public bool DoluMu { get; set; }
}

// Haftalık takvim response için SlotDto (ID ile birlikte)
public class AntrenorMusaitlikSlotDto
{
    public int Id { get; set; } // Müsaitlik ID'si
    public TimeSpan Baslangic { get; set; }
    public TimeSpan Bitis { get; set; }
}

public class MusaitlikHaftalikDto
{
    public string? GunAdi { get; set; }
    public TimeSpan BaslangicSaati { get; set; }
    public TimeSpan BitisSaati { get; set; }
}
public class SecilenSaatDto
{
    public int MusaitlikId { get; set; } // AntrenorMusaitlikPlanlamalari tablosundaki ID
    public TimeSpan BaslangicSaati { get; set; } // Örn: 09:00:00
}

public class TopluRandevuTalepDto
{
    public int AntrenorId { get; set; }
    public List<SecilenSaatDto>? SecilenSaatler { get; set; } 
}