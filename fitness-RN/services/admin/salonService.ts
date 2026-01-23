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
  aciklama?: string;
  CalismaSaatiBas?: string;
  CalismaSaatiBit?: string;
  web_sitesi?: string;
  e_posta?: string;
}

export interface SalonRequest {
  SalonId: number;
  ad: string;
  Adres: string;
  Telefon: string;
  Kapasite: number;
  OzellikAdlari: string[];
  Aciklama?: string;
  CalismaBaslangicSaati?: string;
  CalismaBitisSaati?: string;
  Web_sitesi?: string;
  E_posta?: string;
}

export const salonService = {
  // Tüm salonları getir
  async getAllSalons(): Promise<SalonResponse[]> {
    return await apiClient.get<SalonResponse[]>("/Salon");
  },
  async getSalonById(id: number): Promise<SalonResponse> {
    return await apiClient.get<SalonResponse>(`/Salon/${id}`);
  },

  // Salon güncelle
  async updateSalon(id: number, salon: SalonRequest): Promise<void> {
    await apiClient.put(`/Salon/${id}`, salon);
  },

  // 🔹 Tüm özelikleri getir
  async getAllOzellikler(): Promise<Ozellik[]> {
    return await apiClient.get<Ozellik[]>("/Salon/ozellikler");
  },

  // 🔹 Yeni özellik ekle
  async createOzellik(ad: string): Promise<Ozellik> {
    return await apiClient.post<Ozellik>("/Salon/ozellikler", { ad });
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
    features: salon.ozellikler.map((o) => o.Ad),
    description: salon.aciklama,
    workingHoursStart: salon.CalismaSaatiBas,
    workingHoursEnd: salon.CalismaSaatiBit,
    website: salon.web_sitesi,
    email: salon.e_posta,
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
    Aciklama: data.description,
    CalismaBaslangicSaati: data.workingHoursStart,
    CalismaBitisSaati: data.workingHoursEnd,
    Web_sitesi: data.website,
    E_posta: data.email,
  };
}
