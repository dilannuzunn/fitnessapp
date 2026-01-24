// store/member/memberGroupClassStore.ts
import { create } from "zustand";
import {
  memberGroupClassService,
  type MemberGroupClass,
} from "@/services/member/memberGroupClassService";

interface MemberGroupClassStore {
  groupClasses: MemberGroupClass[];
  loading: boolean;
  error: string | null;

  // Actions
  loadGroupClasses: () => Promise<void>;
  enrollInClass: (classId: number, enrollDate?: string) => Promise<boolean>;
  leaveClass: (classId: number) => Promise<boolean>;
}

export const useMemberGroupClassStore = create<MemberGroupClassStore>(
  (set, get) => ({
    groupClasses: [],
    loading: false,
    error: null,

    loadGroupClasses: async () => {
      set({ loading: true, error: null });
      try {
        const groupClasses = await memberGroupClassService.getAllGroupClasses();
        set({ groupClasses, loading: false });
      } catch (error) {
        console.error("Load group classes error:", error);
        set({
          error:
            error instanceof Error
              ? error.message
              : "Grup dersleri yüklenemedi",
          loading: false,
        });
      }
    },

    enrollInClass: async (classId: number, enrollDate?: string) => {
      try {
        await memberGroupClassService.enrollInClass(classId, enrollDate);

        // Local state'i güncelle - hem dersin genel durumunu hem de schedule'daki spesifik tarihi
        const updatedClasses = get().groupClasses.map((cls) => {
          if (cls.id === classId) {
            return {
              ...cls,
              isEnrolled: true,
              schedule: cls.schedule.map((slot) => {
                // Katılınan tarihe ait slot'u güncelle
                if (enrollDate && slot.date === enrollDate) {
                  return { ...slot, isEnrolled: true };
                }
                return slot;
              }),
            };
          }
          return cls;
        });
        set({ groupClasses: updatedClasses });

        return true;
      } catch (error) {
        console.error("Enroll in class error:", error);
        set({
          error:
            error instanceof Error ? error.message : "Derse katılınamadı",
        });
        return false;
      }
    },

    leaveClass: async (classId: number) => {
      try {
        await memberGroupClassService.leaveClass(classId);

        // Local state'i güncelle - tüm schedule slot'larının isEnrolled'ını false yap
        const updatedClasses = get().groupClasses.map((cls) => {
          if (cls.id === classId) {
            return {
              ...cls,
              isEnrolled: false,
              schedule: cls.schedule.map((slot) => ({
                ...slot,
                isEnrolled: false,
              })),
            };
          }
          return cls;
        });
        set({ groupClasses: updatedClasses });

        return true;
      } catch (error) {
        console.error("Leave class error:", error);
        set({
          error:
            error instanceof Error ? error.message : "Dersten çıkılamadı",
        });
        return false;
      }
    },
  })
);
