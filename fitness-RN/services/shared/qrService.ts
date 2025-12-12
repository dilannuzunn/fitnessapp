// services/shared/qrService.ts
const API_BASE_URL = "http://localhost:5196/api";

export interface QREntryResponse {
  KullaniciId: number;
  KullaniciAdi: string;
  GirisZamani: string;
}

export const qrService = {
  // Son 10 giriş kaydını getir
  async getLastEntries(): Promise<QREntryResponse[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/SalonGirisCikis/son-giris`,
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
      console.error("Get last entries error:", error);
      throw error;
    }
  },

  // Tüm giriş-çıkış kayıtlarını getir (eğer backend'de varsa)
  async getAllEntries(): Promise<QREntryResponse[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/SalonGirisCikis/tum-kayitlar`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        // Eğer endpoint yoksa son girişleri döndür
        return await this.getLastEntries();
      }

      return await response.json();
    } catch (error) {
      console.error("Get all entries error:", error);
      // Fallback: son girişleri döndür
      return await this.getLastEntries();
    }
  },
};
