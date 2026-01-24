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
  KBaslik?: string;
  KAciklama?: string;
  KAktifMi: boolean;
}

export interface CouponLimitRequest {
  GelmeSayisi: number;
  EkSure: number;
  KAktifMi?: boolean;
  KBaslik?: string;
  KAciklama?: string;
}

export interface CouponWinnerResponse {
  kuponId: number;
  kullaniciId: number;
  adSoyad: string;
  kuponKodu: string;
  baslangicTarihi: string;
  bitisTarihi: string;
  aktif: boolean;
  hediyeGun?: number;
}

export interface CouponWinner {
  id: number;
  kuponId: number;
  name: string;
  couponCode: string;
  baslangicTarihi: string;
  bitisTarihi: string;
  aktif: boolean;
  suresiGecti: boolean;
  hediyeGun?: number;
}

export const couponService = {
  // 100 girişe yaklaşan üyeleri getir
  async getMembersNearThreshold(): Promise<MemberNearThreshold[]> {
    const data = await apiClient.get<MemberNearThresholdResponse[]>(
      "/admin/Uye/kupona-yakin",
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
    data: CouponLimitRequest,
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
      "/admin/Kupon/kazananlar",
    );

    console.log("Raw coupon winners response:", JSON.stringify(data, null, 2));

    const mapped = data
      .map((item) => {
        const bitisTarihi = new Date(item.bitisTarihi);
        const simdi = new Date();
        const suresiGecti = bitisTarihi < simdi;

        return {
          id: item.kullaniciId,
          kuponId: item.kuponId,
          name: item.adSoyad,
          couponCode: item.kuponKodu,
          baslangicTarihi: item.baslangicTarihi,
          bitisTarihi: item.bitisTarihi,
          aktif: item.aktif,
          suresiGecti: suresiGecti,
        };
      })
      .filter((winner) => !winner.suresiGecti);

    console.log("Mapped coupon winners:", JSON.stringify(mapped, null, 2));
    return mapped;
  },

  // Üyenin kendi kuponlarını getir
  async getMyKupons(): Promise<{
    kupons: CouponWinner[];
    limitGun: number;
    girişSayisi: number;
  }> {
    // Member-only endpoint'i çağır
    const data = await apiClient.get<{
      kupons: CouponWinnerResponse[];
      limitGun: number;
      girişSayisi: number;
    }>("/admin/Kupon/benim-kuponlarim");

    // Backend'den gelen veriyi frontend formatına dönüştür
    const mapped = data.kupons.map((item) => {
      const bitisTarihi = new Date(item.bitisTarihi);
      const simdi = new Date();
      const suresiGecti = bitisTarihi < simdi;

      return {
        id: item.kullaniciId,
        kuponId: item.kuponId,
        name: "", // Member kendi kuponlarını alırken name gelmez
        couponCode: item.kuponKodu,
        baslangicTarihi: item.baslangicTarihi,
        bitisTarihi: item.bitisTarihi,
        aktif: item.aktif,
        suresiGecti: suresiGecti,
        hediyeGun: item.hediyeGun,
      };
    });

    return {
      kupons: mapped,
      limitGun: data.limitGun,
      girişSayisi: data.girişSayisi,
    };
  },
};
