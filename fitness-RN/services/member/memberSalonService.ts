import { apiClient } from "@/services/apiClient";

export interface MemberSalonResponse {
  salon_id: number;
  ad: string;
  adres: string;
  telefon: string;
  kapasite: number;
  aktif_uye_sayisi: number;
  ozellikler: { Ad: string }[];
  e_posta?: string;
  web_sitesi?: string;
  aciklama?: string;
  CalismaSaatiBas?: string;
  CalismaSaatiBit?: string;
}

export const memberSalonService = {
  // Üyenin bağlı olduğu salonu getir (şimdilik ilk salonu döndürüyoruz)
  async getMySalon(): Promise<MemberSalonResponse> {
    try {
      const response = await apiClient.get<MemberSalonResponse[]>("/Salon");
      if (response && response.length > 0) {
        return response[0]; // İlk salonu döndür
      }
      throw new Error("Salon bilgisi bulunamadı");
    } catch (error) {
      console.error("Get my salon error:", error);
      throw error;
    }
  },
};
