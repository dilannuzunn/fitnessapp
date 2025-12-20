import { apiClient } from "@/services/apiClient";

interface GymActivityResponse {
  kadinSayisi: number;
  erkekSayisi: number;
  toplamSayisi: number;
  kapasite: number;
}

export const gymActivityService = {
  // O an salonda bulunanları getir (cinsiyete göre)
  async getCurrentlyInGym(): Promise<GymActivityResponse> {
    try {
      const response = await apiClient.get<GymActivityResponse>(
        "/SalonGirisCikis/salonda-bulunanlar",
        { requireAuth: false }
      );
      console.log("Gym activity response:", response);
      return response;
    } catch (error) {
      console.error("Get gym activity error:", error);
      // Hata durumunda varsayılan değerler dön
      return {
        kadinSayisi: 0,
        erkekSayisi: 0,
        toplamSayisi: 0,
        kapasite: 100,
      };
    }
  },
};
