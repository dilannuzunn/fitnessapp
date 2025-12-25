// store/salonStore.ts
import { create } from "zustand";
import {
  salonService,
  type SalonResponse,
} from "@/services/admin/salonService";

interface SalonStore {
  salons: SalonResponse[];
  currentSalon: SalonResponse | null;
  loading: boolean;
  error: string | null;

  // Actions
  loadSalons: () => Promise<void>;
  loadSalonById: (id: number) => Promise<void>;
  setCurrentSalon: (salon: SalonResponse) => void;
  updateSalonLocally: (id: number, updatedData: any) => void;
  clearError: () => void;
}

export const useSalonStore = create<SalonStore>((set) => ({
  salons: [],
  currentSalon: null,
  loading: false,
  error: null,

  loadSalons: async () => {
    set({ loading: true, error: null });
    try {
      const data = await salonService.getAllSalons();
      set({ salons: data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  loadSalonById: async (id) => {
    set({ loading: true, error: null });
    try {
      const data = await salonService.getSalonById(id);
      set({ currentSalon: data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  setCurrentSalon: (salon) => {
    set({ currentSalon: salon });
  },
  updateSalonLocally: (id, frontendData) => {
    set((state) => {
      // 1. Modal'dan gelen ["Wifi", "Havuz"] listesini -> [{Ad: "Wifi"}, {Ad: "Havuz"}] yapısına çevir
      let formattedFeatures: any[] = [];
      if (frontendData.features && Array.isArray(frontendData.features)) {
        formattedFeatures = frontendData.features.map(
          (feat: string, index: number) => ({
            OzellikId: index, // Geçici ID, UI'da hata vermesin diye
            Ad: feat,
          })
        );
      }

      // 2. Mevcut salonu bul ve güncelle
      const updatedSalons = state.salons.map((salon) => {
        if (salon.salon_id === id) {
          return {
            ...salon,
            ad: frontendData.name || salon.ad,
            adres: frontendData.address || salon.adres,
            telefon: frontendData.phone || salon.telefon,
            kapasite: frontendData.capacity
              ? parseInt(frontendData.capacity.toString())
              : salon.kapasite,
            aciklama: frontendData.description,
            CalismaSaatiBas: frontendData.workingHoursStart,
            CalismaSaatiBit: frontendData.workingHoursEnd,
            web_sitesi: frontendData.website,
            e_posta: frontendData.email,
            ozellikler: formattedFeatures,
          };
        }
        return salon;
      });

      // 3. Eğer şu an detay sayfasındaysak (currentSalon) onu da güncelle
      let updatedCurrentSalon = state.currentSalon;
      if (state.currentSalon && state.currentSalon.salon_id === id) {
        updatedCurrentSalon = {
          ...state.currentSalon,
          ad: frontendData.name || state.currentSalon.ad,
          adres: frontendData.address || state.currentSalon.adres,
          telefon: frontendData.phone || state.currentSalon.telefon,
          kapasite: frontendData.capacity
            ? parseInt(frontendData.capacity.toString())
            : state.currentSalon.kapasite,
          ozellikler:
            formattedFeatures.length > 0
              ? formattedFeatures
              : state.currentSalon.ozellikler,
          aciklama: frontendData.description,
          CalismaSaatiBas: frontendData.workingHoursStart,
          CalismaSaatiBit: frontendData.workingHoursEnd,
          web_sitesi: frontendData.website,
          e_posta: frontendData.email,
        };
      }

      return {
        salons: updatedSalons,
        currentSalon: updatedCurrentSalon,
      };
    });
  },

  clearError: () => set({ error: null }),
}));
