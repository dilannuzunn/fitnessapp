import { apiClient } from "@/services/apiClient";

export interface MemberPackageResponse {
  paket_adi: string;
  paket_detayi: string;
  fiyat: number;
  sure_gun: number;
  populer: boolean;
  Ozellikler: string[];
}

export const memberPackageService = {
  // Tüm aktif paketleri getir (üye için)
  async getAllPackages(): Promise<MemberPackageResponse[]> {
    try {
      const response = await apiClient.get<MemberPackageResponse[]>(
        "/uye/AbonelikDetaylari/paketler"
      );
      return response;
    } catch (error) {
      console.error("Get all packages error:", error);
      throw error;
    }
  },
};
