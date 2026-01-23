// services/trainer/trainerPrivateLessonService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen özel ders tipi
export interface ApiPrivateLesson {
  RandevuId: number;
  Baslangic: string;
  Bitis: string;
  Antrenor?: string;
  Uye?: string;
  Durum: number | string;
}

// Frontend özel ders tipi
export interface TrainerPrivateLesson {
  id: string;
  studentName: string;
  time: string;
  date: string;
  goal: string;
  status: "scheduled" | "completed" | "cancelled";
  duration: string;
}

export const trainerPrivateLessonService = {
  // Antrenörün tüm özel derslerini getir
  async getAllPrivateLessons(): Promise<TrainerPrivateLesson[]> {
    try {
      const data = await apiClient.get<ApiPrivateLesson[]>(
        "/antrenor/OzelDers/ozel-derslerim",
      );
      console.log("✅ Private lessons loaded:", data);
      return data.map(mapApiLessonToFrontend);
    } catch (error) {
      console.error("❌ Get private lessons error:", error);
      throw error;
    }
  },

  // Planlanmış dersleri getir
  async getScheduledLessons(): Promise<TrainerPrivateLesson[]> {
    try {
      const data = await apiClient.get<ApiPrivateLesson[]>(
        "/antrenor/OzelDers/planlanmis",
      );
      console.log("hata: ", data);
      console.log("✅ Scheduled lessons loaded:", data);
      return data.map(mapApiLessonToFrontend);
    } catch (error) {
      console.error("❌ Get scheduled lessons error:", error);

      throw error;
    }
  },
};

// Backend'den gelen veriyi frontend formatına çevir
export const mapApiLessonToFrontend = (
  item: ApiPrivateLesson,
): TrainerPrivateLesson => {
  const startDate = new Date(item.Baslangic);
  const endDate = new Date(item.Bitis);

  return {
    id: item.RandevuId?.toString() || Math.random().toString(),
    studentName: item.Uye || "Bilinmiyor",
    time: startDate.toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    date: startDate.toLocaleDateString("tr-TR"),
    goal: "Özel antrenman",
    status: mapStatus(item.Durum),
    duration:
      Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60)) +
      " dk",
  };
};

// Durum mapping
const mapStatus = (
  durum: number | string,
): "scheduled" | "completed" | "cancelled" => {
  if (durum === 0 || durum === "beklemede") return "scheduled";
  if (durum === 1 || durum === "onaylandi") return "completed";
  return "cancelled";
};
