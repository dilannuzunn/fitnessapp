import { create } from "zustand";
import {
  packageService,
  type PackageResponse,
} from "@/services/admin/paketService";

interface PackageStore {
  packages: PackageResponse[];
  loading: boolean;
  error: string | null;

  // Actions
  setPackages: (packages: PackageResponse[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  loadPackages: (salonId: number) => Promise<void>;
  clearError: () => void;
  updatePackageOzelDersSaati: (
    packageId: number,
    ozelDersSaati: number,
  ) => void;
}

export const usePackageStore = create<PackageStore>((set) => ({
  packages: [],
  loading: false,
  error: null,

  setPackages: (packages) => set({ packages }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  loadPackages: async (salonId) => {
    set({ loading: true, error: null });
    try {
      const data = await packageService.getPackagesBySalonId(salonId);
      set({ packages: data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),

  updatePackageOzelDersSaati: (packageId, ozelDersSaati) =>
    set((state) => ({
      packages: state.packages.map((pkg) =>
        pkg.paket_id === packageId
          ? { ...pkg, ozel_ders_hakki: ozelDersSaati }
          : pkg,
      ),
    })),
}));
