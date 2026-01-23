import { apiClient } from "@/services/apiClient";

export interface PrivateLessonRequest {
  AntrenorId: number;
  UyeId: number;
  SalonId: number;
  BaslangicZamani: string;
  BitisZamani: string;
}

export interface PrivateLessonResponse {
  id: number;
  date: string;
  time: string;
  member: string;
  memberPhone?: string;
  trainer: string;
  status: "Planlandı" | "Onaylandı" | "İptal Edildi";
}

// Backend'den gelen raw response
export interface PrivateLessonBackendResponse {
  id: number;
  date: string;
  time: string;
  member: string;
  memberPhone?: string;
  trainer: string;
  status: "beklemede" | "onaylandi" | "iptal";
}

const mapStatus = (
  backendStatus: string,
): "Planlandı" | "Onaylandı" | "İptal Edildi" => {
  switch (backendStatus) {
    case "beklemede":
      return "Planlandı";
    case "onaylandi":
      return "Onaylandı";
    case "iptal":
      return "İptal Edildi";
    default:
      return "Planlandı";
  }
};

export const privateLessonService = {
  // Tüm özel dersleri getir
  async getAllPrivateLessons(): Promise<PrivateLessonResponse[]> {
    const data = await apiClient.get<PrivateLessonBackendResponse[]>(
      "/admin/Randevular/ozel-ders",
    );
    return data.map((lesson) => ({
      ...lesson,
      status: mapStatus(lesson.status),
    }));
  },

  // Özel ders oluştur
  async createPrivateLesson(
    lessonData: PrivateLessonRequest,
  ): Promise<{ RandevuId: number; Message: string }> {
    return await apiClient.post<{ RandevuId: number; Message: string }>(
      "/admin/Randevular/ozel-ders",
      lessonData,
    );
  },

  // Özel dersi iptal et
  async cancelPrivateLesson(
    randevuId: number,
    antrenorId: number,
  ): Promise<{ message: string; RandevuId: number }> {
    return await apiClient.put<{ message: string; RandevuId: number }>(
      `/admin/Randevular/iptal/${randevuId}?antrenorId=${antrenorId}`,
      {}, // PUT request için boş body gönder
    );
  },

  // Randevu ID'sine göre getir
  async getPrivateLessonById(randevuId: number): Promise<any> {
    return await apiClient.get(`/admin/Randevular/${randevuId}`);
  },

  // Tüm randevuları getir (hepsi endpoint)
  async getAllAppointments(): Promise<any[]> {
    return await apiClient.get<any[]>("/admin/Randevular/hepsi");
  },

  // İptal edilmiş randevuları getir
  async getCancelledAppointments(): Promise<any[]> {
    return await apiClient.get<any[]>("/admin/Randevular/iptal");
  },
};
