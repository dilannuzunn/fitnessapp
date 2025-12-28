// store/trainer/trainerPrivateLessonStore.ts
import { create } from "zustand";
import {
  trainerPrivateLessonService,
  type TrainerPrivateLesson,
} from "@/services/trainer/trainerPrivateLessonService";

interface TrainerPrivateLessonStore {
  privateLessons: TrainerPrivateLesson[];
  loading: boolean;
  error: string | null;

  // Actions
  loadPrivateLessons: () => Promise<void>;
  loadScheduledLessons: () => Promise<void>;
  clearError: () => void;
}

export const useTrainerPrivateLessonStore = create<TrainerPrivateLessonStore>(
  (set) => ({
    privateLessons: [],
    loading: false,
    error: null,

    loadPrivateLessons: async () => {
      set({ loading: true, error: null });
      try {
        const lessons = await trainerPrivateLessonService.getAllPrivateLessons();
        console.log("🔄 Private lessons loaded to store:", lessons);
        set({ privateLessons: lessons, loading: false });
      } catch (error: any) {
        console.error("❌ Load private lessons error:", error);
        set({
          error:
            error instanceof Error
              ? error.message
              : "Özel dersler yüklenemedi",
          loading: false,
          privateLessons: [],
        });
      }
    },

    loadScheduledLessons: async () => {
      set({ loading: true, error: null });
      try {
        const lessons = await trainerPrivateLessonService.getScheduledLessons();
        console.log("🔄 Scheduled lessons loaded to store:", lessons);
        set({ privateLessons: lessons, loading: false });
      } catch (error: any) {
        console.error("❌ Load scheduled lessons error:", error);
        set({
          error:
            error instanceof Error
              ? error.message
              : "Planlanmış dersler yüklenemedi",
          loading: false,
          privateLessons: [],
        });
      }
    },

    clearError: () => set({ error: null }),
  })
);
