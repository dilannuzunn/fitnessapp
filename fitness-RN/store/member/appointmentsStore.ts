// store/member/appointmentsStore.ts
import { create } from "zustand";
import {
  appointmentsService,
  type GroupClassAppointment,
  type PrivateLessonAppointment,
} from "@/services/member/appointmentsService";

interface AppointmentsStore {
  groupClasses: GroupClassAppointment[];
  privateLessons: PrivateLessonAppointment[];
  loading: boolean;
  error: string | null;

  // Actions
  loadGroupClasses: () => Promise<void>;
  loadPrivateLessons: () => Promise<void>;
  loadAllAppointments: () => Promise<void>;
  leaveGroupClass: (classId: number) => Promise<boolean>;
  addMockPrivateLesson: (lesson: PrivateLessonAppointment) => void;
}

export const useAppointmentsStore = create<AppointmentsStore>((set, get) => ({
  groupClasses: [],
  privateLessons: [],
  loading: false,
  error: null,

  loadGroupClasses: async () => {
    set({ loading: true, error: null });
    try {
      const groupClasses = await appointmentsService.getGroupClasses();
      set({ groupClasses, loading: false });
    } catch (error) {
      console.error("Load group classes error:", error);
      set({
        error:
          error instanceof Error ? error.message : "Grup dersleri yüklenemedi",
        loading: false,
      });
    }
  },

  loadPrivateLessons: async () => {
    set({ loading: true, error: null });
    try {
      const privateLessons = await appointmentsService.getPrivateLessons();
      set({ privateLessons, loading: false });
    } catch (error) {
      console.error("Load private lessons error:", error);
      set({
        error:
          error instanceof Error ? error.message : "Özel dersler yüklenemedi",
        loading: false,
      });
    }
  },

  loadAllAppointments: async () => {
    set({ loading: true, error: null });
    try {
      const [groupClasses, privateLessons] = await Promise.all([
        appointmentsService.getGroupClasses(),
        appointmentsService.getPrivateLessons(),
      ]);
      set({ groupClasses, privateLessons, loading: false });
    } catch (error) {
      console.error("Load appointments error:", error);
      // Hata durumunda boş array ile devam et (mock veriler eklenebilsin diye)
      set({
        groupClasses: [],
        privateLessons: [],
        loading: false,
      });
    }
  },

  leaveGroupClass: async (classId: number) => {
    try {
      await appointmentsService.leaveGroupClass(classId);

      // Local state'ten kaldır
      const updatedClasses = get().groupClasses.filter(
        (cls) => cls.id !== classId,
      );
      set({ groupClasses: updatedClasses });

      return true;
    } catch (error) {
      console.error("Leave group class error:", error);
      set({
        error: error instanceof Error ? error.message : "Dersten çıkılamadı",
      });
      return false;
    }
  },

  addMockPrivateLesson: (lesson: PrivateLessonAppointment) => {
    const currentLessons = get().privateLessons;
    set({ privateLessons: [...currentLessons, lesson] });
  },
}));
