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
  loadParticipants: (classId: string) => Promise<void>;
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

        // İlk önce basic mapping yap
        const basicMapped = apiData.map((d) => mapApiGrupDersToFrontend(d, 0));

        // Her ders için katılımcı sayısını paralel olarak çek
        const classesWithCounts = await Promise.all(
          basicMapped.map(async (ders) => {
            const count = await trainerGroupClassService.getClassParticipantCount(
              ders.id
            );
            return { ...ders, currentStudents: count };
          })
        );

        console.log("🔄 Mapped trainer classes with counts:", classesWithCounts);
        set({ groupClasses: classesWithCounts, loading: false });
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
      try {
        const participants = await trainerGroupClassService.getClassParticipants(
          classId
        );

        // İlgili dersin participants listesini güncelle
        set((state) => ({
          groupClasses: state.groupClasses.map((cls) =>
            cls.id === classId ? { ...cls, participants } : cls
          ),
        }));
      } catch (error) {
        console.error("❌ Load participants error:", error);
      }
    },

    toggleExpanded: (classId: string) => {
      const currentExpanded = get().expandedItems;
      const newExpanded = new Set(currentExpanded);

      if (newExpanded.has(classId)) {
        newExpanded.delete(classId);
      } else {
        newExpanded.add(classId);
        // Expand olduğunda katılımcıları yükle
        const targetClass = get().groupClasses.find((c) => c.id === classId);
        if (targetClass && targetClass.participants.length === 0) {
          get().loadParticipants(classId);
        }
      }

      set({ expandedItems: newExpanded });
    },

    clearError: () => set({ error: null }),
  })
);
