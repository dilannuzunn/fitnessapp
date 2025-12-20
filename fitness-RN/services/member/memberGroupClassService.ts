// services/member/memberGroupClassService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen grup dersi response
interface GrupDersUyeBackendResponse {
  GrupDersId: number;
  Tarih: string;
  Saat?: string;
  MaxKatilimci: number;
  Aciklama?: string;
  KatildiMi: boolean;
  AntrenorAdi?: string;
  SalonAdi?: string;
  DersGunleri: Array<{
    Id: number;
    GrupDersId: number;
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
  }>;
}

// Frontend grup dersi formatı
export interface MemberGroupClass {
  id: number;
  className: string;
  date: string;
  time: string;
  maxCapacity: number;
  description?: string;
  isEnrolled: boolean;
  schedule: Array<{
    id: number;
    day: string;
    startTime: string;
    endTime: string;
  }>;
  instructor?: string;
  room?: string;
}

export const memberGroupClassService = {
  // Tüm grup derslerini getir
  async getAllGroupClasses(): Promise<MemberGroupClass[]> {
    try {
      const data = await apiClient.get<GrupDersUyeBackendResponse[]>(
        "/uye/GrupDers/grup-ders"
      );

      return data.map((ders) => {
        // Saat bilgisi için: Eğer Saat varsa onu kullan, yoksa DersGunleri'ndeki ilk saati kullan
        let timeString = "Belirtilmemiş";
        if (ders.Saat) {
          timeString = ders.Saat.substring(0, 5);
        } else if (ders.DersGunleri && ders.DersGunleri.length > 0) {
          const firstDay = ders.DersGunleri[0];
          timeString = `${firstDay.BaslangicSaati.substring(0, 5)} - ${firstDay.BitisSaati.substring(0, 5)}`;
        }

        return {
          id: ders.GrupDersId,
          className: "Grup Dersi", // Backend'de DersIsmi yok, varsayılan
          date: new Date(ders.Tarih).toLocaleDateString("tr-TR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          }),
          time: timeString,
          maxCapacity: ders.MaxKatilimci,
          description: ders.Aciklama,
          isEnrolled: ders.KatildiMi,
          schedule: ders.DersGunleri.map((gun) => ({
            id: gun.Id,
            day: gun.Gun,
            startTime: gun.BaslangicSaati.substring(0, 5),
            endTime: gun.BitisSaati.substring(0, 5),
          })),
          instructor: ders.AntrenorAdi || "Belirtilmemiş",
          room: ders.SalonAdi || "Belirtilmemiş",
        };
      });
    } catch (error) {
      console.error("Get group classes error:", error);
      throw error;
    }
  },

  // Derse katıl
  async enrollInClass(classId: number): Promise<void> {
    try {
      await apiClient.put(`/uye/GrupDers/katil/${classId}`, {});
    } catch (error) {
      console.error("Enroll in class error:", error);
      throw error;
    }
  },

  // Dersten çık
  async leaveClass(classId: number): Promise<void> {
    try {
      await apiClient.delete(`/uye/GrupDers/Cikis/${classId}`);
    } catch (error) {
      console.error("Leave class error:", error);
      throw error;
    }
  },
};
