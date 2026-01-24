import { create } from "zustand";
import { telafiDersService, AntrenorTelafiPaneliDto, TelafiDersDto } from "../../services/trainer/telafiDersService";

interface TelafiDersStore {
  // State
  bekleyenler: TelafiDersDto[];
  planlananlar: TelafiDersDto[];
  tamamlananlar: TelafiDersDto[];
  loading: boolean;
  error: string | null;

  // Actions
  loadTelafiPaneli: () => Promise<void>;
  telafiOnayla: (telafiId: number) => Promise<void>;
  telafiReddet: (telafiId: number) => Promise<void>;
  resetError: () => void;
}

export const useTelafiDersStore = create<TelafiDersStore>((set) => ({
  // Initial state
  bekleyenler: [],
  planlananlar: [],
  tamamlananlar: [],
  loading: false,
  error: null,

  // Load telafi paneli
  loadTelafiPaneli: async () => {
    try {
      set({ loading: true, error: null });
      const data = await telafiDersService.getTelafiPaneli();
      set({
        bekleyenler: data.Bekleyenler || [],
        planlananlar: data.Planlananlar || [],
        tamamlananlar: data.Tamamlananlar || [],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error?.message || "Telafi paneli yüklenirken hata oluştu",
        loading: false,
      });
      console.error("Error loading telafi paneli:", error);
    }
  },

  // Approve telafi
  telafiOnayla: async (telafiId: number) => {
    try {
      set({ loading: true, error: null });
      await telafiDersService.telafiOnayla(telafiId);
      
      // Paneli yenile
      const data = await telafiDersService.getTelafiPaneli();
      set({
        bekleyenler: data.Bekleyenler || [],
        planlananlar: data.Planlananlar || [],
        tamamlananlar: data.Tamamlananlar || [],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error?.message || "Telafi onaylanırken hata oluştu",
        loading: false,
      });
      throw error;
    }
  },

  // Reject telafi
  telafiReddet: async (telafiId: number) => {
    try {
      set({ loading: true, error: null });
      await telafiDersService.telafiReddet(telafiId);
      
      // Paneli yenile
      const data = await telafiDersService.getTelafiPaneli();
      set({
        bekleyenler: data.Bekleyenler || [],
        planlananlar: data.Planlananlar || [],
        tamamlananlar: data.Tamamlananlar || [],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error?.message || "Telafi reddedilirken hata oluştu",
        loading: false,
      });
      throw error;
    }
  },

  // Reset error
  resetError: () => set({ error: null }),
}));
