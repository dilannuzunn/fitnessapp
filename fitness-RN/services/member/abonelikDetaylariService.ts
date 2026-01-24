// services/member/abonelikDetaylariService.ts

import { apiClient } from "@/services/apiClient";

// Backend'ten gelen veri (DTO)
export interface UyeAbonelikDetayRaw {
  Ad: string;
  Soyad: string;
  PaketAdi: string;
  PaketDetayi: string;
  Fiyat: number;
  PaketSuresiGun: number;
  Baslangic: string;
  Bitis: string;
  KalanGun: number;
  Durum: string;
  GelmeSayisi: number;
  Ozellikler: string[];
  PopulerMi?: boolean;
  AylikOzelDersSaati?: number;
}

// Frontend'de kullanacağımız format
export interface UyeAbonelikDetay {
  fullName: string;
  visitCount: number;
  packageName: string;
  packageDetails: string;
  price: number;
  remainingDays: number;
  totalDays: number;
  startDate: string;
  endDate: string;
  status: string;
  features: string[];
  isPopular: boolean;
  monthlyPrivateLessonHours: number;
}

// Backend verisini Frontend formatına çevir
function mapBackendToFrontend(rawData: UyeAbonelikDetayRaw): UyeAbonelikDetay {
  // MOCK: Backend'den gelene kadar paket adına göre mock değer
  let mockMonthlyHours = 0;
  if (rawData.PaketAdi) {
    const paketAdi = rawData.PaketAdi.toLowerCase();
    if (paketAdi.includes("premium") || paketAdi.includes("özel")) {
      mockMonthlyHours = 8; // Premium paketler için 8 saat
    } else if (paketAdi.includes("standart") || paketAdi.includes("orta")) {
      mockMonthlyHours = 4; // Standart paketler için 4 saat
    } else if (paketAdi.includes("temel") || paketAdi.includes("basic")) {
      mockMonthlyHours = 2; // Temel paketler için 2 saat
    }
  }

  return {
    fullName: `${rawData.Ad} ${rawData.Soyad}`,
    visitCount: rawData.GelmeSayisi,
    packageName: rawData.PaketAdi,
    packageDetails: rawData.PaketDetayi,
    price: rawData.Fiyat,
    remainingDays: rawData.KalanGun,
    totalDays: rawData.PaketSuresiGun,
    startDate: rawData.Baslangic,
    endDate: rawData.Bitis,
    status: rawData.Durum,
    features: rawData.Ozellikler || [],
    isPopular: rawData.PopulerMi || false,
    monthlyPrivateLessonHours: rawData.AylikOzelDersSaati || mockMonthlyHours,
  };
}

export const abonelikDetaylariService = {
  // Abonelik detaylarını getir
  async getAbonelikDetay(): Promise<UyeAbonelikDetay> {
    try {
      const data = await apiClient.get<UyeAbonelikDetayRaw>(
        "/uye/AbonelikDetaylari/abonelik-detay"
      );
      return mapBackendToFrontend(data);
    } catch (error) {
      console.error("Get abonelik detay error:", error);
      throw error;
    }
  },

  // Kalan özel ders hakkını getir
  async getKalanOzelDersHakki(): Promise<{
    toplamHak: number;
    kullanilan: number;
    kalanHak: number;
    paketAdi: string;
  }> {
    try {
      const data = await apiClient.get<{
        success: boolean;
        toplamHak: number;
        kullanilan: number;
        kalanHak: number;
        paketAdi: string;
        mesaj?: string;
      }>("/uye/Musaitlik/kalan-ozel-ders-hakki");
      
      console.log("✅ Kalan özel ders hakkı:", data);
      
      return {
        toplamHak: data.toplamHak || 0,
        kullanilan: data.kullanilan || 0,
        kalanHak: data.kalanHak || 0,
        paketAdi: data.paketAdi || "Bilinmiyor"
      };
    } catch (error) {
      console.error("Get kalan özel ders hakkı error:", error);
      throw error;
    }
  },

  // Tüm paketleri getir
  async getTumPaketler(): Promise<any[]> {
    try {
      const data = await apiClient.get<any[]>(
        "/uye/AbonelikDetaylari/paketler"
      );
      return data;
    } catch (error) {
      console.error("Get paketler error:", error);
      throw error;
    }
  },
};
