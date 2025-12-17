// services/member/abonelikDetaylariService.ts

import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://localhost:5196/api";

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
      const token = await AsyncStorage.getItem("authToken");
      
      if (!token) {
        throw new Error("Token bulunamadı. Lütfen yeniden giriş yapınız.");
      }

      const response = await fetch(
        `${API_BASE_URL}/uye/AbonelikDetaylari/abonelik-detay`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Oturum süresi doldu. Lütfen yeniden giriş yapınız.");
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: UyeAbonelikDetayRaw = await response.json();
      return mapBackendToFrontend(data);
    } catch (error) {
      console.error("Get abonelik detay error:", error);
      throw error;
    }
  },

  // Tüm paketleri getir
  async getTumPaketler(): Promise<any[]> {
    try {
      const token = await AsyncStorage.getItem("authToken");
      
      if (!token) {
        throw new Error("Token bulunamadı. Lütfen yeniden giriş yapınız.");
      }

      const response = await fetch(
        `${API_BASE_URL}/uye/AbonelikDetaylari/paketler`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Get paketler error:", error);
      throw error;
    }
  },
};
