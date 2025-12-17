import { apiClient } from "@/services/apiClient";

interface Ozellik {
  OzellikId: number;
  Ad: string;
}

export interface SalonResponse {
  salon_id: number;
  ad: string;
  adres: string;
  telefon: string;
  kapasite: number;
  aktif_uye_sayisi: number;
  ozellikler: Ozellik[];
}

export interface SalonRequest {
  SalonId: number;
  ad: string;
  Adres: string;
  Telefon: string;
  Kapasite: number;
  OzellikAdlari: string[];
}

export const salonService = {
  // Tüm salonları getir
  async getAllSalons(): Promise<SalonResponse[]> {
    return await apiClient.get<SalonResponse[]>("/Salon");
  },

  // Salon güncelle
  async updateSalon(id: number, salon: SalonRequest): Promise<void> {
    await apiClient.put(`/Salon/${id}`, salon);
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
    features: salon.ozellikler.map(o => o.Ad),
  };
}

// Frontend verisini backend formatına çevir
export function mapSalonToBackend(id: number, data: any): SalonRequest {
  return {
    SalonId: id,
    ad: data.name,
    Adres: data.address,
    Telefon: data.phone,
    Kapasite: data.capacity,
    OzellikAdlari: data.features || [],
  };
}
