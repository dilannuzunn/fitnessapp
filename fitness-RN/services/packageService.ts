const API_BASE_URL = "http://localhost:5196/api";

export interface PackageResponse {
  paket_id: number;
  paket_adi: string;
  paket_detayi: string;
  fiyat: number;
  sure_gun: number;
  Salon?: string;
  Ozellikler: string[];
  salon_id?: number; // Backend'den gelmeyebilir, optional
}

export interface PackageRequest {
  salon_id: number;
  paket_adi: string;
  paket_detayi: string;
  fiyat: number;
  sure_gun: number;
  ozellikler: string[];
}

export const packageService = {
  // Tüm paketleri getir
  async getAllPackages(): Promise<PackageResponse[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/Paket`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching packages:", error);
      throw error;
    }
  },

  // Belirli salon ID'ye göre paketleri getir
  async getPackagesBySalonId(salonId: number): Promise<PackageResponse[]> {
    try {
      // Backend'in route sorunu nedeniyle tüm paketleri çek ve frontend'de filtrele
      const url = `${API_BASE_URL}/Paket`;
      console.log("DEBUG packageService: Making request to:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("DEBUG packageService: Response status:", response.status);
      console.log("DEBUG packageService: Response ok:", response.ok);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("DEBUG packageService: All packages from backend:", data);

      // Frontend'de salon ID'ye göre filtrele
      // UYARI: Tüm paketler çekiliyor, backend route problemi nedeniyle
      const filteredData = data; // Tüm paketleri döndür (salon_id verileri backend'de yok)
      console.log("DEBUG packageService: Filtered data:", filteredData);

      return filteredData;
    } catch (error) {
      console.error("ERROR Error fetching packages by salon:", error);
      throw error;
    }
  },

  // Paket detayı getir
  async getPackageById(id: number): Promise<PackageResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/Paket/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching package:", error);
      throw error;
    }
  },

  // Paket ekle
  async addPackage(packageData: PackageRequest): Promise<{
    paket_id: number;
    paket_adi: string;
    fiyat: number;
    sure_gun: number;
    ozellikler: string[];
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/Paket/paket-ekle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(packageData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error adding package:", error);
      throw error;
    }
  },

  // Paket güncelle
  async updatePackage(id: number, packageData: PackageRequest): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/Paket/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(packageData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error updating package:", error);
      throw error;
    }
  },

  // Paket sil
  async deletePackage(id: number): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/Paket/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error deleting package:", error);
      throw error;
    }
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

  // Popülerlik kontrolü - premium ve fit içeren paketler popüler olarak işaretlensin
  const isPopular =
    pkg.paket_adi.toLowerCase().includes("premium") ||
    pkg.paket_adi.toLowerCase().includes("fit") ||
    pkg.fiyat > 800; // Yüksek fiyatlı paketler popüler

  return {
    id: pkg.paket_id,
    name: pkg.paket_adi,
    duration: duration,
    price: pkg.fiyat,
    features: pkg.Ozellikler || [],
    description: pkg.paket_detayi,
    isPopular: isPopular,
    durationInDays: pkg.sure_gun,
    salon: pkg.Salon,
  };
}

// Frontend verisini backend formatına çevir
export function mapPackageToBackend(
  pkg: any,
  salonId: number = 1
): PackageRequest {
  // Süreyi güne çevir
  let durationInDays = pkg.durationInDays || 30; // Varsayılan 30 gün

  if (typeof pkg.duration === "string") {
    const duration = pkg.duration.toLowerCase();
    if (duration.includes("1 ay")) durationInDays = 30;
    else if (duration.includes("2 ay")) durationInDays = 60;
    else if (duration.includes("3 ay")) durationInDays = 90;
    else if (duration.includes("6 ay")) durationInDays = 180;
    else if (duration.includes("1 yıl")) durationInDays = 365;
  }

  return {
    salon_id: salonId,
    paket_adi: pkg.name,
    paket_detayi: pkg.description || `${pkg.name} paketi`,
    fiyat: pkg.price,
    sure_gun: durationInDays,
    ozellikler: pkg.features || [],
  };
}
