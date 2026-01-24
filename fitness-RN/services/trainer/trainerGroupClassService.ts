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
  participants: string[];
}

// Katılımcı tipi
export interface Participant {
  ad: string;
  soyad: string;
}

export const trainerGroupClassService = {
  // Tüm grup derslerini getir
  async getAllGroupClasses(): Promise<ApiGrupDers[]> {
    try {
      const data = await apiClient.get<ApiGrupDers[]>(
        "/antrenor/GrupDers/grup-ders"
      );
      console.log("✅ Trainer group classes loaded:", data);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("❌ Get trainer group classes error:", error);
      throw error;
    }
  },

  // Belirli bir dersin katılımcılarını getir
  async getClassParticipants(classId: string): Promise<string[]> {
    try {
      const data = await apiClient.get<Participant[]>(
        `/antrenor/GrupDers/${classId}/son-5-katilimci`
      );
      return data.map((k) => `${k.ad} ${k.soyad}`) || [];
    } catch (error) {
      console.error("❌ Get class participants error:", error);
      return [];
    }
  },

  // Belirli bir dersin katılımcı sayısını getir
  async getClassParticipantCount(classId: string): Promise<number> {
    try {
      const data = await apiClient.get<Participant[]>(
        `/antrenor/GrupDers/${classId}/son-5-katilimci`
      );
      return data.length || 0;
    } catch (error) {
      console.error("❌ Get participant count error:", error);
      return 0;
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
  currentStudents: number = 0
): TrainerGroupClass => {
  return {
    id: String(apiDers.GrupDersId || 0),
    name: apiDers.DersIsmi || "İsimsiz Ders",
    description: apiDers.Aciklama || "Açıklama yok",
    capacity: apiDers.MaxKatilimci || 0,
    currentStudents,
    date:
      apiDers.DersGunleri && apiDers.DersGunleri.length > 0
        ? apiDers.DersGunleri
            .map((g) => {
              if (!g.Tarih) return "-";
              const tarih = new Date(g.Tarih).toLocaleDateString("tr-TR");
              return `${tarih} (${g.Gun})`;
            })
            .join(", ")
        : "-",
    time:
      apiDers.DersGunleri && apiDers.DersGunleri.length > 0
        ? apiDers.DersGunleri
            .map((g) => {
              const gun = g.Gun || "-";
              const baslangic = formatTimeSpan(g.BaslangicSaati);
              const bitis = formatTimeSpan(g.BitisSaati);
              return `${gun} ${baslangic}-${bitis}`;
            })
            .join(", ")
        : "Zaman belirtilmemiş",
    participants: [],
  };
};
