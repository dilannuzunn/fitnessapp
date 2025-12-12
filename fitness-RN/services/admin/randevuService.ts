const API_BASE_URL = "http://localhost:5196/api";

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
  room: string;
  member: string;
  memberPhone?: string;
  trainer: string;
  status: "Planlandı" | "Onaylandı" | "İptal Edildi";
}

export const privateLessonService = {
  // Tüm özel dersleri getir
  async getAllPrivateLessons(): Promise<PrivateLessonResponse[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/Randevular/ozel-ders`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Get private lessons error:", error);
      throw error;
    }
  },

  // Özel ders oluştur
  async createPrivateLesson(
    lessonData: PrivateLessonRequest
  ): Promise<{ RandevuId: number; Message: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/Randevular/ozel-ders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(lessonData),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Create private lesson error:", error);
      throw error;
    }
  },

  // Özel dersi iptal et
  async cancelPrivateLesson(
    randevuId: number,
    antrenorId: number
  ): Promise<{ message: string; RandevuId: number }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/Randevular/iptal/${randevuId}?antrenorId=${antrenorId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Cancel private lesson error:", error);
      throw error;
    }
  },
};
