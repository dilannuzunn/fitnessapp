// store/trainer/trainerGroupClassStore.ts
import { create } from "zustand";
import {
  trainerGroupClassService,
  type TrainerGroupClass,
  mapApiGrupDersToFrontend,
} from "@/services/trainer/trainerGroupClassService";

interface TrainerGroupClassStore {
  groupClasses: TrainerGroupClass[];
  loading: boolean;
  error: string | null;
  expandedItems: Set<string>;

  // Actions
  loadGroupClasses: () => Promise<void>;
  toggleExpanded: (classId: string) => void;
  clearError: () => void;
}

export const useTrainerGroupClassStore = create<TrainerGroupClassStore>(
  (set, get) => ({
    groupClasses: [],
    loading: false,
    error: null,
    expandedItems: new Set(),

    loadGroupClasses: async () => {
      set({ loading: true, error: null });
      try {
        const apiData = await trainerGroupClassService.getAllGroupClasses();

        if (!apiData || apiData.length === 0) {
          console.log("ℹ️ No group classes found");
          set({ groupClasses: [], loading: false });
          return;
        }

        // Backend'den gelen veriyi frontend formatına map et
        const mappedClasses = apiData.map((d) => mapApiGrupDersToFrontend(d));

        console.log("🔄 Mapped trainer classes:", mappedClasses);
        set({ groupClasses: mappedClasses, loading: false });
      } catch (error: any) {
        console.error("❌ Load trainer group classes error:", error);
        set({
          error:
            error instanceof Error
              ? error.message
              : "Grup dersleri yüklenemedi",
          loading: false,
          groupClasses: [],
        });
      }
    },

    loadParticipants: async (classId: string) => {
      // Artık gerekli değil, veriler backend'den direkt geliyor
    },

    toggleExpanded: (classId: string) => {
      const currentExpanded = get().expandedItems;
      const newExpanded = new Set(currentExpanded);

      if (newExpanded.has(classId)) {
        newExpanded.delete(classId);
      } else {
        newExpanded.add(classId);
        // Expand olduğunda katılımcılar zaten yüklü
      }

      set({ expandedItems: newExpanded });
    },

    clearError: () => set({ error: null }),
  }),
);
