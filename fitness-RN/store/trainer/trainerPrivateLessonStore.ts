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
  approveLesson: (randevuId: number) => Promise<void>;
  rejectLesson: (randevuId: number) => Promise<void>;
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
        const lessons =
          await trainerPrivateLessonService.getAllPrivateLessons();
        console.log("🔄 Private lessons loaded to store:", lessons);
        set({ privateLessons: lessons, loading: false });
      } catch (error: any) {
        console.error("❌ Load private lessons error:", error);
        set({
          error:
            error instanceof Error ? error.message : "Özel dersler yüklenemedi",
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

    approveLesson: async (randevuId: number) => {
      try {
        await trainerPrivateLessonService.approveLesson(randevuId, true);
        // Store'da privateLessons güncellenmiş olacak
        // Detail page'de local state zaten güncellendi
      } catch (error: any) {
        console.error("❌ Approve lesson error:", error);
        set({
          error:
            error instanceof Error ? error.message : "Derse onay verilemedi",
        });
        throw error;
      }
    },

    rejectLesson: async (randevuId: number) => {
      try {
        await trainerPrivateLessonService.approveLesson(randevuId, false);
        // Store'da privateLessons güncellenmiş olacak
        // Detail page'de local state zaten güncellendi
      } catch (error: any) {
        console.error("❌ Reject lesson error:", error);
        set({
          error: error instanceof Error ? error.message : "Ders reddedilemedi",
        });
        throw error;
      }
    },
  }),
);
