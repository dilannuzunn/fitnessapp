import { apiClient } from "@/services/apiClient";

export interface BildirimResponse {
  bildirim_kullanici_id: number;
  baslik: string;
  mesaj: string;
  olusturulma_tarihi: string; // ISO date
  olusturulma_saati: string; // TimeSpan format (HH:mm:ss)
  okundu: boolean;
  okundugu_tarih: string | null;
}

export const bildirimService = {
  // Kullanıcının bildirimlerini getir
  async getBildirimlerim(): Promise<BildirimResponse[]> {
    try {
      const data = await apiClient.get<BildirimResponse[]>("/Bildirimler", {
        requireAuth: true,
      });
      return data || [];
    } catch (error) {
      console.error("Bildirimler getirilirken hata:", error);
      throw error;
    }
  },

  // Bildirimi okundu olarak işaretle
  async markAsRead(bildirim_kullanici_id: number): Promise<void> {
    try {
      await apiClient.put(
        `/Bildirimler/okundu/${bildirim_kullanici_id}`,
        {},
        { requireAuth: true },
      );
    } catch (error) {
      console.error("Bildirim okundu işareti konurken hata:", error);
      throw error;
    }
  },

  // Okunmamış bildirim sayısını getir
  async getUnreadCount(): Promise<number> {
    try {
      const data = await apiClient.get<{ okunmamis: number }>(
        "/Bildirimler/okunmamis-sayi",
        { requireAuth: true },
      );
      return data?.okunmamis || 0;
    } catch (error) {
      console.error("Okunmamış bildirim sayısı getirilirken hata:", error);
      return 0;
    }
  },
};
