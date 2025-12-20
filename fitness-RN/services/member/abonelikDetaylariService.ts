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
}

// Backend verisini Frontend formatına çevir
function mapBackendToFrontend(rawData: UyeAbonelikDetayRaw): UyeAbonelikDetay {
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
