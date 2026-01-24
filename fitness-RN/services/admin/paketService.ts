import { apiClient } from "@/services/apiClient";

export interface PackageResponse {
  paket_id: number;
  paket_adi: string;
  paket_detayi: string;
  fiyat: number;
  sure_gun: number;
  ozel_ders_hakki?: number;
  ozel_ders_saati?: number;
  populer?: boolean;
  PopulerMi?: boolean;
  Salon?: string;
  Ozellikler: string[];
  salon_id?: number;
}

export interface PackageRequest {
  salon_id: number;
  paket_adi: string;
  paket_detayi: string;
  fiyat: number;
  sure_gun: number;
  ozel_ders_hakki?: number;
  populer: boolean;
  ozellikler: string[];
}

export const packageService = {
  // Tüm paketleri getir
  async getAllPackages(): Promise<PackageResponse[]> {
    return await apiClient.get<PackageResponse[]>("/admin/Paket");
  },

  // Belirli salon ID'ye göre paketleri getir
  async getPackagesBySalonId(salonId: number): Promise<PackageResponse[]> {
    return await apiClient.get<PackageResponse[]>(
      `/admin/Paket/salon/${salonId}`,
    );
  },

  // Paket detayı getir
  async getPackageById(id: number): Promise<PackageResponse> {
    return await apiClient.get<PackageResponse>(`/admin/Paket/${id}`);
  },

  // Paket ekle
  async addPackage(packageData: PackageRequest): Promise<{
    paket_id: number;
    paket_adi: string;
    fiyat: number;
    sure_gun: number;
    ozellikler: string[];
  }> {
    return await apiClient.post("/admin/Paket/paket-ekle", packageData);
  },

  // Paket güncelle
  async updatePackage(id: number, packageData: PackageRequest): Promise<void> {
    await apiClient.put(`/admin/Paket/${id}`, packageData);
  },

  // Paket sil
  async deletePackage(id: number): Promise<void> {
    await apiClient.delete(`/admin/Paket/${id}`);
  },

  // Tüm mevcut paket özelliklerini getir
  async getAllFeatures(): Promise<
    Array<{ OzellikId: number; OzellikAdi: string }>
  > {
    return await apiClient.get<
      Array<{ OzellikId: number; OzellikAdi: string }>
    >("/admin/Paket/ozellikler");
  },

  // Yeni özellik ekle
  async addFeature(OzellikAdi: string): Promise<{
    OzellikId: number;
    OzellikAdi: string;
  }> {
    return await apiClient.post("/admin/Paket/ozellikler", {
      OzellikAdi,
    });
  },

  // Özellik sil
  async deleteFeature(OzellikId: number): Promise<void> {
    await apiClient.delete(`/admin/Paket/ozellikler/${OzellikId}`);
  },
};

// Backend verisini frontend formatına çevir
function formatDurationFromDays(days: number) {
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);
  const remMonths = months % 12;

  if (years >= 1 && remMonths === 0) return `${years} Yıl`;
  if (years >= 1) return `${years} Yıl ${remMonths} Ay`;
  if (months >= 1) return `${months} Ay`;
  return `${days} Gün`;
}

export function mapPackageToFrontend(pkg: PackageResponse) {
  const duration = formatDurationFromDays(pkg.sure_gun);

  return {
    id: pkg.paket_id,
    name: pkg.paket_adi,
    duration: duration,
    price: pkg.fiyat,
    features: pkg.Ozellikler || [],
    description: pkg.paket_detayi,
    isPopular: pkg.populer || pkg.PopulerMi || false,
    durationInDays: pkg.sure_gun,
    salon: pkg.Salon,
    // 🔹 Backend'den gelen ozel_ders_hakki veya ozel_ders_saati'ni kullan
    ozelDersSaati:
      (pkg.ozel_ders_hakki !== null && pkg.ozel_ders_hakki !== undefined
        ? pkg.ozel_ders_hakki
        : pkg.ozel_ders_saati) || 0,
  };
}

// Frontend verisini backend formatına çevir
export function mapPackageToBackend(
  pkg: any,
  salonId: number = 1,
): PackageRequest {
  // Süreyi güne çevir
  let durationInDays = 30; // Varsayılan değer

  // Eğer durationInDays direkt geçildiyse kullan
  if (pkg.durationInDays && typeof pkg.durationInDays === "number") {
    durationInDays = pkg.durationInDays;
  }
  // Eğer duration string ise parse et
  else if (typeof pkg.duration === "string") {
    const duration = pkg.duration.toLowerCase();
    if (duration.includes("1 ay")) durationInDays = 30;
    else if (duration.includes("2 ay")) durationInDays = 60;
    else if (duration.includes("3 ay")) durationInDays = 90;
    else if (duration.includes("6 ay")) durationInDays = 180;
    else if (duration.includes("1 yıl")) durationInDays = 365;
  }

  // Fiyatı number'a convert et
  const price =
    typeof pkg.price === "string" ? parseFloat(pkg.price) : pkg.price;

  return {
    salon_id: salonId,
    paket_adi: pkg.name,
    paket_detayi: pkg.description || `${pkg.name} paketi`,
    fiyat: price,
    sure_gun: durationInDays,
    ozel_ders_hakki: pkg.ozelDersSaati ? parseInt(pkg.ozelDersSaati) : 0,
    populer: pkg.isPopular || false,
    ozellikler: pkg.features || [],
  };
}
