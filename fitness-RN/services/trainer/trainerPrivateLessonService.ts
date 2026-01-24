// services/trainer/trainerPrivateLessonService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen özel ders tipi
export interface ApiPrivateLesson {
  RandevuId: number;
  Baslangic: string;
  Bitis: string;
  AntrenorAdSoyad?: string;
  UyeAdSoyad?: string;
  Durum: string;
  TarihMetin?: string;
  SaatMetin?: string;
}

// Frontend özel ders tipi - birden fazla saat dilimi içerebilir
export interface LessonSlot {
  randevuId: number;
  startDateTime: string;
  endDateTime: string;
  date: string;
  time: string;
  duration: string;
}

export interface TrainerPrivateLesson {
  id: string; // studentName + random
  randevuIds: number[]; // tüm randevu ID'leri
  studentName: string;
  status: "scheduled" | "completed" | "cancelled";
  slots: LessonSlot[]; // tüm saat dilimleri
  totalDuration: string; // toplam süre
  goal: string;
}

export const trainerPrivateLessonService = {
  // Antrenörün tüm özel derslerini getir
  async getAllPrivateLessons(): Promise<TrainerPrivateLesson[]> {
    try {
      const data = await apiClient.get<ApiPrivateLesson[]>(
        "/antrenor/ozelDers/ozel-derslerim",
      );
      console.log("✅ Private lessons loaded:", data);
      return groupLessonsByStudent(data);
    } catch (error) {
      console.error("❌ Get private lessons error:", error);
      throw error;
    }
  },

  // Planlanmış dersleri getir
  async getScheduledLessons(): Promise<TrainerPrivateLesson[]> {
    try {
      const data = await apiClient.get<ApiPrivateLesson[]>(
        "/antrenor/ozelDers/planlanmis",
      );
      console.log("✅ Scheduled lessons loaded:", data);
      return groupLessonsByStudent(data);
    } catch (error) {
      console.error("❌ Get scheduled lessons error:", error);
      throw error;
    }
  },

  // Randevu onay/reddet
  async approveLesson(randevuId: number, approve: boolean): Promise<boolean> {
    try {
      console.log(
        `📝 Randevu ${approve ? "onaylanıyor" : "reddediliyor"}:`,
        randevuId,
      );
      const response = await apiClient.patch(
        `/antrenor/ozelDers/randevu-cevapla/${randevuId}`,
        approve,
      );
      console.log("✅ Randevu yanıtlandı:", response);
      return true;
    } catch (error) {
      console.error("❌ Approve lesson error:", error);
      throw error;
    }
  },
};

// Öğrenci bazında dersler grupla
export const groupLessonsByStudent = (
  items: ApiPrivateLesson[],
): TrainerPrivateLesson[] => {
  const grouped = new Map<string, ApiPrivateLesson[]>();

  // Öğrenci adına göre grupla
  items.forEach((item) => {
    const key = `${item.UyeAdSoyad || "Bilinmiyor"}`;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(item);
  });

  // Her grup için bir TrainerPrivateLesson oluştur
  return Array.from(grouped.entries()).map(([studentName, lessons]) => {
    // Tüm dersler aynı status'a sahip olmalı, ama kontrol et
    const firstLesson = lessons[0];
    const status = mapStatus(firstLesson.Durum);

    // Tüm saat dilimlerini hesapla
    const slots = lessons.map((lesson) => {
      const startDate = new Date(lesson.Baslangic);
      const endDate = new Date(lesson.Bitis);
      const duration = Math.round(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60),
      );

      return {
        randevuId: lesson.RandevuId,
        startDateTime: lesson.Baslangic,
        endDateTime: lesson.Bitis,
        date: startDate.toLocaleDateString("tr-TR"),
        time: startDate.toLocaleTimeString("tr-TR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        duration: duration + " dk",
      };
    });

    // Toplam süre
    const totalMinutes = lessons.reduce((sum, lesson) => {
      const startDate = new Date(lesson.Baslangic);
      const endDate = new Date(lesson.Bitis);
      return (
        sum +
        Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60))
      );
    }, 0);
    const totalHours = totalMinutes / 60;

    return {
      id: `${studentName}_${lessons[0].RandevuId}`,
      randevuIds: lessons.map((l) => l.RandevuId),
      studentName,
      status,
      slots: slots.sort(
        (a, b) =>
          new Date(a.startDateTime).getTime() -
          new Date(b.startDateTime).getTime(),
      ),
      totalDuration: totalHours === 1 ? "1 saat" : `${totalHours} saat`,
      goal: "Özel antrenman",
    };
  });
};

// Durum mapping
const mapStatus = (
  durum: number | string,
): "scheduled" | "completed" | "cancelled" => {
  if (durum === 0 || durum === "beklemede") return "scheduled";
  if (durum === 1 || durum === "onaylandi") return "completed";
  return "cancelled";
};
