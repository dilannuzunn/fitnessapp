// services/member/memberGroupClassService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen grup dersi response
interface GrupDersUyeBackendResponse {
  GrupDersId: number;
  DersIsmi?: string;
  MaxKatilimci: number;
  Aciklama?: string;
  KatildiMi: boolean;
  AntrenorAdi?: string;
  SalonAdi?: string;
  DersGunleri: Array<{
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
    Tarih: string; // Dinamik hesaplanan tarih
    KatildiMi: boolean; // Bu tarihte katılıp katılmadığı
    IptalMi: boolean; // ✅ İzin nedeniyle iptal edildi mi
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
    date: string; // Her gün için hesaplanan tarih
    isEnrolled: boolean; // Bu spesifik tarihte katılıp katılmadığı
    isCanceled?: boolean; // ✅ İzin nedeniyle iptal edildi mi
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
        // Saat bilgisi: DersGunleri'ndeki ilk saati kullan
        let timeString = "Belirtilmemiş";
        if (ders.DersGunleri && ders.DersGunleri.length > 0) {
          const firstDay = ders.DersGunleri[0];
          timeString = `${firstDay.BaslangicSaati.substring(0, 5)} - ${firstDay.BitisSaati.substring(0, 5)}`;
        }

        // Tarih bilgisi: İlk ders gününün tarihini kullan
        let dateString = "Belirtilmemiş";
        if (ders.DersGunleri && ders.DersGunleri.length > 0) {
          dateString = new Date(ders.DersGunleri[0].Tarih).toLocaleDateString("tr-TR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          });
        }

        return {
          id: ders.GrupDersId,
          className: ders.DersIsmi || "Grup Dersi",
          date: dateString,
          time: timeString,
          maxCapacity: ders.MaxKatilimci,
          description: ders.Aciklama,
          isEnrolled: ders.KatildiMi,
          schedule: ders.DersGunleri.map((gun, idx) => ({
            id: idx,
            day: gun.Gun,
            startTime: gun.BaslangicSaati.substring(0, 5),
            endTime: gun.BitisSaati.substring(0, 5),
            date: gun.Tarih,
            isEnrolled: gun.KatildiMi, // Bu tarihte katılıp katılmadığı
            isCanceled: gun.IptalMi, // ✅ İzin nedeniyle iptal edildi mi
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

  // Derse katıl (belirli bir tarihte)
  async enrollInClass(classId: number, enrollDate?: string): Promise<void> {
    try {
      // Eğer tarih sağlanmadıysa, ilk ders tarihini kullan
      const dateToEnroll = enrollDate || new Date().toISOString().split('T')[0];
      
      await apiClient.put(`/uye/GrupDers/katil`, {
        DersId: classId,
        DersTarihi: dateToEnroll,
      });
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
