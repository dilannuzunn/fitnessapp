const API_BASE_URL = "http://localhost:5196/api";

export interface SalonResponse {
  salon_id: number;
  ad: string;
  adres: string;
  telefon: string;
  kapasite: number;
  aktif_uye_sayisi: number;
  Qr_kod: string;
  qr_foto?: string;
  aciklama?: string;
  web_sitesi?: string;
  e_posta?: string;
}

export interface SalonRequest {
  ad: string;
  adres: string;
  telefon: string;
  kapasite: number;
  aktif_uye_sayisi?: number;
  aciklama?: string;
  web_sitesi?: string;
  e_posta?: string;
}

export const salonService = {
  // Tüm salonları getir
  async getAllSalons(): Promise<SalonResponse[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/Salon`, {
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
      console.error("Error fetching salons:", error);
      throw error;
    }
  },

  // Salon detayı getir
  async getSalonById(id: number): Promise<SalonResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/Salon/${id}`, {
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
      console.error("Error fetching salon:", error);
      throw error;
    }
  },
};

// Backend verisini frontend formatına çevir
export function mapSalonToFrontend(salon: SalonResponse) {
  return {
    id: salon.salon_id,
    name: salon.ad,
    address: salon.adres,
    phone: salon.telefon,
    capacity: salon.kapasite,
    activeMembers: salon.aktif_uye_sayisi,
    qrCode: salon.Qr_kod,
    qrPhoto: salon.qr_foto || "",
    description: salon.aciklama || "",
    website: salon.web_sitesi || "",
    email: salon.e_posta || "",
  };
}
