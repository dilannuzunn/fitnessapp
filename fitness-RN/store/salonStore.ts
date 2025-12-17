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

  clearError: () => set({ error: null }),
}));
