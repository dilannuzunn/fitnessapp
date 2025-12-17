import { create } from "zustand";
import {
  privateLessonService,
  type PrivateLessonRequest,
  type PrivateLessonResponse,
} from "@/services/admin/randevuService";

export interface MemberPrivateLesson {
  id: number;
  trainer: string;
  trainerSpecialty: string;
  date: string;
  time: string;
  room: string;
  status: "Planlandı" | "Onaylandı" | "İptal Edildi";
  bookingDate: string;
  goal?: string;
  duration?: string;
  trainerId?: number;
}

interface PrivateLessonStore {
  privateLessons: PrivateLessonResponse[];
  loading: boolean;
  error: string | null;

  // Actions
  loadPrivateLessons: () => Promise<void>;
  addPrivateLesson: (lesson: PrivateLessonRequest) => Promise<void>;
  updatePrivateLesson: (
    id: number,
    lessonData: Partial<PrivateLessonResponse>
  ) => void;
  deletePrivateLesson: (id: number) => void;
  cancelLessonByTrainer: (lessonId: number, trainerId: number) => Promise<void>;
  getMemberLessons: (memberId: number) => MemberPrivateLesson[];
  getTrainerLessons: (trainerId: number) => PrivateLessonResponse[];
  clearError: () => void;
}

export const usePrivateLessonStore = create<PrivateLessonStore>((set, get) => ({
  privateLessons: [],
  loading: false,
  error: null,

  loadPrivateLessons: async () => {
    set({ loading: true, error: null });
    try {
      const data = await privateLessonService.getAllPrivateLessons();
      set({ privateLessons: data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addPrivateLesson: async (lessonData) => {
    set({ loading: true, error: null });
    try {
      await privateLessonService.createPrivateLesson(lessonData);
      // Listeyi yeniden yükle
      await get().loadPrivateLessons();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updatePrivateLesson: (id, lessonData) => {
    const { privateLessons } = get();
    set({
      privateLessons: privateLessons.map((lesson) =>
        lesson.id === id ? { ...lesson, ...lessonData } : lesson
      ),
    });
  },

  deletePrivateLesson: (id) => {
    const { privateLessons } = get();
    set({
      privateLessons: privateLessons.filter((lesson) => lesson.id !== id),
    });
  },

  cancelLessonByTrainer: async (lessonId, trainerId) => {
    set({ loading: true, error: null });
    try {
      await privateLessonService.cancelPrivateLesson(lessonId, trainerId);
      // Listeyi yeniden yükle
      await get().loadPrivateLessons();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  getMemberLessons: (memberId) => {
    const { privateLessons } = get();
    return privateLessons
      .filter((lesson) => lesson.member?.includes(memberId.toString()))
      .map((lesson) => ({
        id: lesson.id,
        trainer: lesson.trainer,
        trainerSpecialty: "Kişisel Antrenör",
        date: lesson.date,
        time: lesson.time,
        room: lesson.room,
        status: lesson.status,
        bookingDate: "",
        trainerId: 0,
      }));
  },

  getTrainerLessons: (trainerId) => {
    const { privateLessons } = get();
    return privateLessons.filter((lesson) =>
      lesson.trainer?.includes(trainerId.toString())
    );
  },

  clearError: () => set({ error: null }),
}));
