// services/trainer/trainerGroupClassService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen grup dersi tipi
export interface ApiGrupDers {
  GrupDersId: number;
  DersIsmi: string | null;
  Tarih: string;
  MaxKatilimci: number;
  Aciklama: string | null;
  KatilimTarihi: string;
  DersGunleri: {
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
    Tarih: string;
    KatilimciSayisi: number;
    Son5Katilimci: {
      Ad: string;
      Soyad: string;
      Fotograf?: string | null;
    }[];
  }[];
}

// Frontend grup dersi tipi
export interface TrainerGroupClass {
  id: string;
  name: string;
  time: string;
  date: string;
  capacity: number;
  currentStudents: number;
  description: string;
  participants: {
    ad: string;
    soyad: string;
    fotograf?: string | null;
  }[];
  dersGunleriDetay: {
    gun: string;
    baslangicSaati: string;
    bitisSaati: string;
    tarih: string;
    katilimciSayisi: number;
    son5Katilimci: {
      ad: string;
      soyad: string;
      fotograf?: string | null;
    }[];
  }[];
}

export const trainerGroupClassService = {
  // Tüm grup derslerini getir
  async getAllGroupClasses(): Promise<ApiGrupDers[]> {
    try {
      const data = await apiClient.get<ApiGrupDers[]>(
        "/antrenor/GrupDers/grup-ders",
      );
      console.log("✅ Trainer group classes loaded:", data);

      // Response'u kontrol et
      if (!Array.isArray(data)) {
        console.warn("⚠️ Backend response is not an array:", data);
        return [];
      }

      return data;
    } catch (error) {
      console.error("❌ Get trainer group classes error:", error);
      // Hata durumunda boş array döndür (exception fırlatma)
      return [];
    }
  },
};

// TimeSpan formatından saat:dakika formatına çevirme
export const formatTimeSpan = (timeSpan: string): string => {
  if (!timeSpan) return "00:00";
  const parts = timeSpan.split(":");
  return `${parts[0] || "00"}:${parts[1] || "00"}`;
};

// Backend'den gelen veriyi frontend formatına map etme
export const mapApiGrupDersToFrontend = (
  apiDers: ApiGrupDers,
): TrainerGroupClass => {
  // En yakın tarihteki dersin katılımcılarını bul
  const closestDay = apiDers.DersGunleri.reduce((closest, current) => {
    const currentDate = new Date(current.Tarih).getTime();
    const closestDate = new Date(closest.Tarih).getTime();
    return Math.abs(currentDate - Date.now()) <
      Math.abs(closestDate - Date.now())
      ? current
      : closest;
  });

  // En yakın dersin katılımcı sayısı ve listesi
  const nearestParticipantCount = closestDay
    ? closestDay.KatilimciSayisi || 0
    : 0;

  const nearestParticipants = closestDay
    ? (closestDay.Son5Katilimci || []).map((k) => ({
        ad: k.Ad || "",
        soyad: k.Soyad || "",
        fotograf: k.Fotograf,
      }))
    : [];

  return {
    id: String(apiDers.GrupDersId || 0),
    name: apiDers.DersIsmi || "İsimsiz Ders",
    description: apiDers.Aciklama || "Açıklama yok",
    capacity: apiDers.MaxKatilimci || 0,
    currentStudents: nearestParticipantCount,
    date:
      apiDers.DersGunleri && apiDers.DersGunleri.length > 0
        ? apiDers.DersGunleri.map((g) => {
            if (!g.Tarih) return "-";
            const tarih = new Date(g.Tarih).toLocaleDateString("tr-TR");
            return `${tarih} (${g.Gun})`;
          }).join(", ")
        : "-",
    time:
      apiDers.DersGunleri && apiDers.DersGunleri.length > 0
        ? apiDers.DersGunleri.map((g) => {
            const gun = g.Gun || "-";
            const baslangic = formatTimeSpan(g.BaslangicSaati);
            const bitis = formatTimeSpan(g.BitisSaati);
            return `${gun} ${baslangic}-${bitis}`;
          }).join(", ")
        : "Zaman belirtilmemiş",
    participants: nearestParticipants,
    dersGunleriDetay: apiDers.DersGunleri.map((g) => ({
      gun: g.Gun || "-",
      baslangicSaati: formatTimeSpan(g.BaslangicSaati),
      bitisSaati: formatTimeSpan(g.BitisSaati),
      tarih: g.Tarih ? new Date(g.Tarih).toLocaleDateString("tr-TR") : "-",
      katilimciSayisi: g.KatilimciSayisi || 0,
      son5Katilimci: (g.Son5Katilimci || []).map((k) => ({
        ad: k.Ad || "",
        soyad: k.Soyad || "",
        fotograf: k.Fotograf,
      })),
    })),
  };
};
