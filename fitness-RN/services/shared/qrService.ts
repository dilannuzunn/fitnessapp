// services/shared/qrService.ts
import { apiClient } from "@/services/apiClient";

export interface QREntryResponse {
  KullaniciId: number;
  KullaniciAdi: string;
  GirisZamani: string;
}

export interface MyEntryResponse {
  GirisZamani: string;
  CikisZamani?: string;
  Durum: string;
}

export interface AdminEntryResponse {
  KullaniciAdi: string;
  GirisZamani: string;
  CikisZamani?: string;
  Durum: string;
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

  // Kullanıcının kendi giriş/çıkış kayıtlarını getir
  async getMyEntries(): Promise<MyEntryResponse[]> {
    try {
      const response = await apiClient.get<MyEntryResponse[]>(
        "/SalonGirisCikis/benim-kayitlarim"
      );
      return response;
    } catch (error) {
      console.error("Get my entries error:", error);
      throw error;
    }
  },

  // Belirli bir kullanıcının giriş/çıkış kayıtlarını getir (admin/antrenör için)
  async getUserEntries(kullaniciId: number): Promise<MyEntryResponse[]> {
    try {
      const response = await apiClient.get<MyEntryResponse[]>(
        `/SalonGirisCikis/kullanici-kayitlari/${kullaniciId}`
      );
      return response;
    } catch (error) {
      console.error("Get user entries error:", error);
      throw error;
    }
  },

  // Tüm üyelerin giriş/çıkış kayıtlarını getir (admin için)
  async getAllMembersEntries(): Promise<AdminEntryResponse[]> {
    try {
      const response = await apiClient.get<AdminEntryResponse[]>(
        "/SalonGirisCikis/tum-uyeler-kayitlari"
      );
      return response;
    } catch (error) {
      console.error("Get all members entries error:", error);
      throw error;
    }
  },

  // Tüm antrenörlerin giriş/çıkış kayıtlarını getir (admin için)
  async getAllTrainersEntries(): Promise<AdminEntryResponse[]> {
    try {
      const response = await apiClient.get<AdminEntryResponse[]>(
        "/SalonGirisCikis/tum-antrenorler-kayitlari"
      );
      return response;
    } catch (error) {
      console.error("Get all trainers entries error:", error);
      throw error;
    }
  },

  // QR kod ile giriş/çıkış yap
  async checkInOut(qrToken: string): Promise<CheckInOutResponse> {
    try {
      // Herhangi bir QR kod okunduğunda varsayılan salon QR kodu kullan
      // Backend Guid bekliyor, geçerli bir Guid gönderelim
      const defaultSalonQr = "00000000-0000-0000-0000-000000000001";

      const response = await apiClient.post<CheckInOutResponse>(
        "/SalonGirisCikis/giris-cikis",
        { QrToken: defaultSalonQr }
      );
      return response;
    } catch (error) {
      console.error("Check in/out error:", error);
      throw error;
    }
  },
};
