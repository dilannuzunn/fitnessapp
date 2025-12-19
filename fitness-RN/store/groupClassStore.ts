import { create } from "zustand";
import groupLessonService, {
  type GroupLesson,
  type GroupLessonDto,
} from "@/services/admin/dersService";

interface GroupClassStore {
  groupClasses: GroupLesson[];
  loading: boolean;
  error: string | null;

  // Actions
  loadGroupClasses: () => Promise<void>;
  addGroupClass: (groupClass: GroupLessonDto) => Promise<void>;
  updateGroupClass: (
    id: number,
    groupClassData: GroupLessonDto
  ) => Promise<void>;
  deleteGroupClass: (id: number) => Promise<void>;
  enrollMemberInClass: (classId: number) => void;
  removeMemberFromClass: (classId: number) => void;
  clearError: () => void;
}

export const useGroupClassStore = create<GroupClassStore>((set, get) => ({
  groupClasses: [],
  loading: false,
  error: null,

  loadGroupClasses: async () => {
    set({ loading: true, error: null });
    try {
      const data = await groupLessonService.getAllGroupLessons();
      set({ groupClasses: data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addGroupClass: async (groupClassData) => {
    set({ loading: true, error: null });
    try {
      await groupLessonService.createGroupLesson(groupClassData);
      // Listeyi yeniden yükle
      await get().loadGroupClasses();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateGroupClass: async (id, groupClassData) => {
    set({ loading: true, error: null });
    try {
      await groupLessonService.updateGroupLesson(id, groupClassData);
      // Listeyi yeniden yükle
      await get().loadGroupClasses();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteGroupClass: async (id) => {
    set({ loading: true, error: null });
    try {
      await groupLessonService.deleteGroupLesson(id);
      // Listeyi yeniden yükle
      await get().loadGroupClasses();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  enrollMemberInClass: (classId) => {
    const { groupClasses } = get();
    set({
      groupClasses: groupClasses.map((gc) =>
        gc.GrupDersId === classId
          ? { ...gc, MaxKatilimci: gc.MaxKatilimci + 1 }
          : gc
      ),
    });
  },

  removeMemberFromClass: (classId) => {
    const { groupClasses } = get();
    set({
      groupClasses: groupClasses.map((gc) =>
        gc.GrupDersId === classId && gc.MaxKatilimci > 0
          ? { ...gc, MaxKatilimci: gc.MaxKatilimci - 1 }
          : gc
      ),
    });
  },

  clearError: () => set({ error: null }),
}));
