import { apiClient } from "@/services/apiClient";

// Backend response format
export interface MemberNearThresholdResponse {
  UyeId: number;
  AdSoyad: string;
  GelmeGunSayisi: number;
}

// Frontend format
export interface MemberNearThreshold {
  id: number;
  name: string;
  entryCount: number;
}

export interface CouponLimitResponse {
  LimitId: number;
  LimitGün: number;
  EkSüre: number;
}

export interface CouponLimitRequest {
  GelmeSayisi: number;
  EkSure: number;
}

export interface CouponWinnerResponse {
  UyeId: number;
  AdSoyad: string;
  Telefon: string;
  KuponKodu: string;
}

export interface CouponWinner {
  id: number;
  name: string;
  phone: string;
  couponCode: string;
}

export const couponService = {
  // 100 girişe yaklaşan üyeleri getir
  async getMembersNearThreshold(): Promise<MemberNearThreshold[]> {
    const data = await apiClient.get<MemberNearThresholdResponse[]>(
      "/admin/Uye/kupona-yakin"
    );

    // Backend'den gelen veriyi frontend formatına dönüştür
    return data.map((item) => ({
      id: item.UyeId,
      name: item.AdSoyad,
      entryCount: item.GelmeGunSayisi,
    }));
  },

  // Kupon limitini getir
  async getCouponLimit(): Promise<CouponLimitResponse> {
    return await apiClient.get<CouponLimitResponse>("/admin/Kupon");
  },

  // Kupon limitini güncelle
  async updateCouponLimit(
    data: CouponLimitRequest
  ): Promise<{ message: string }> {
    return await apiClient.put("/admin/Kupon", data);
  },

  // Üyeye kupon tanımla
  async assignCoupon(userId: number): Promise<{ message: string }> {
    return await apiClient.post(`/admin/Kupon/tanımla/${userId}`);
  },

  // Kupon kazananları getir
  async getCouponWinners(): Promise<CouponWinner[]> {
    const data = await apiClient.get<CouponWinnerResponse[]>(
      "/admin/Kupon/kazananlar"
    );

    return data.map((item) => ({
      id: item.UyeId,
      name: item.AdSoyad,
      phone: item.Telefon,
      couponCode: item.KuponKodu,
    }));
  },
};
