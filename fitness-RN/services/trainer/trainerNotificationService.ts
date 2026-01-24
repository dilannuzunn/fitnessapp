// services/trainer/trainerNotificationService.ts
import { apiClient } from "@/services/apiClient";

export interface TrainerNotification {
  bildirim_kullanici_id: number;
  baslik: string;
  mesaj: string;
  olusturulma_tarihi: string;
  olusturulma_saati: string;
  okundu: boolean;
  okundugu_tarih?: string;
}

export interface UnreadCountResponse {
  okunmamis: number;
}

export const trainerNotificationService = {
  // Trainer'ın bildirimlerini getir
  async getNotifications(): Promise<TrainerNotification[]> {
    try {
      console.log("🔔 Trainer bildirimleri getiriliyor...");
      console.log("🔗 API Endpoint:", "/Bildirimler");

      const response =
        await apiClient.get<TrainerNotification[]>("/Bildirimler");
      console.log("✅ Trainer bildirimleri RAW response:", response);
      console.log(
        "📊 Bildirim sayısı:",
        Array.isArray(response) ? response.length : "Array değil!",
      );

      return response || [];
    } catch (error) {
      console.error("❌ Trainer bildirim getirme hatası:", error);
      console.error("❌ Error details:", JSON.stringify(error, null, 2));
      return []; // Hata durumunda boş array döndür
    }
  },

  // Okunmamış bildirim sayısını getir
  async getUnreadCount(): Promise<number> {
    try {
      console.log("🔢 Okunmamış bildirim sayısı getiriliyor...");
      const response = await apiClient.get<UnreadCountResponse>(
        "/Bildirimler/okunmamis-sayi",
      );
      console.log("✅ Okunmamış sayı:", response?.okunmamis);
      return response?.okunmamis || 0;
    } catch (error) {
      console.error("❌ Okunmamış sayı getirme hatası:", error);
      return 0; // Hata durumunda 0 döndür
    }
  },

  // Bildirimi okundu olarak işaretle
  async markAsRead(bildirimKullaniciId: number): Promise<boolean> {
    try {
      console.log("✅ Bildirim okundu yapılıyor:", bildirimKullaniciId);
      await apiClient.put(`/Bildirimler/okundu/${bildirimKullaniciId}`, {});
      console.log("✅ Bildirim okundu yapıldı");
      return true;
    } catch (error) {
      console.error("❌ Bildirim okundu yapma hatası:", error);
      return false;
    }
  },

  // Test bildirimi oluştur (sadece development)
  async createTestNotification(): Promise<boolean> {
    try {
      console.log("🧪 Test bildirimi oluşturuluyor...");
      await apiClient.post("/Bildirimler/test-bildirim", {});
      console.log("✅ Test bildirimi oluşturuldu");
      return true;
    } catch (error) {
      console.error("❌ Test bildirimi oluşturma hatası:", error);
      return false;
    }
  },
};
