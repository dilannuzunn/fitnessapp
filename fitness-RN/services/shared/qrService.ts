// services/shared/qrService.ts
import { apiClient } from "@/services/apiClient";

export interface QREntryResponse {
  KullaniciId: number;
  KullaniciAdi: string;
  GirisZamani: string;
}

export interface CheckInOutResponse {
  message: string;
}

export const qrService = {
  // Son 10 giriş kaydını getir
  async getLastEntries(): Promise<QREntryResponse[]> {
    try {
      const response = await apiClient.get<QREntryResponse[]>(
        "/SalonGirisCikis/son-giris"
      );
      return response;
    } catch (error) {
      console.error("Get last entries error:", error);
      throw error;
    }
  },

  // Tüm giriş-çıkış kayıtlarını getir (eğer backend'de varsa)
  async getAllEntries(): Promise<QREntryResponse[]> {
    try {
      const response = await apiClient.get<QREntryResponse[]>(
        "/SalonGirisCikis/tum-kayitlar"
      );
      return response;
    } catch (error) {
      console.error("Get all entries error:", error);
      // Fallback: son girişleri döndür
      return await this.getLastEntries();
    }
  },

  // QR kod ile giriş/çıkış yap
  async checkInOut(qrToken: string): Promise<CheckInOutResponse> {
    try {
      const response = await apiClient.post<CheckInOutResponse>(
        "/SalonGirisCikis/giris-cikis",
        { QrToken: qrToken }
      );
      return response;
    } catch (error) {
      console.error("Check in/out error:", error);
      throw error;
    }
  },
};
