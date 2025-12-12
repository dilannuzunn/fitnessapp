// services/admin/couponService.ts
const API_BASE_URL = "http://localhost:5196/api";

export interface MemberNearThreshold {
  UyeId: number;
  AdSoyad: string;
  GelmeGunSayisi: number;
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

export const couponService = {
  // 100 girişe yaklaşan üyeleri getir
  async getMembersNearThreshold(): Promise<MemberNearThreshold[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Uye/kupona-yakin`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Backend'den gelen veriyi UI için format dönüştür
      return data.map((item: any) => ({
        id: item.UyeId,
        name: item.AdSoyad,
        entryCount: item.GelmeGunSayisi,
      }));
    } catch (error) {
      console.error("Get members near threshold error:", error);
      throw error;
    }
  },

  // Kupon limitini getir
  async getCouponLimit(): Promise<CouponLimitResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Kupon`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Get coupon limit error:", error);
      throw error;
    }
  },

  // Kupon limitini güncelle
  async updateCouponLimit(
    data: CouponLimitRequest
  ): Promise<{ message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Kupon`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Update coupon limit error:", error);
      throw error;
    }
  },

  // Üyeye kupon tanımla
  async assignCoupon(userId: number): Promise<{ message: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/Kupon/tanımla/${userId}`,
        {
          method: "POST",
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
      console.error("Assign coupon error:", error);
      throw error;
    }
  },
};
