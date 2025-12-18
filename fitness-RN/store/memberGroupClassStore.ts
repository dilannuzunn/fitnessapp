import { create } from "zustand";

export interface MemberGroupClassEnrollment {
  id: number;
  memberId: number;
  groupClassId: number;
  groupClassName: string;
  instructor: string;
  date: string;
  time: string;
  room: string;
  status: "Aktif" | "Tamamlandı" | "İptal";
}

interface MemberGroupClassStore {
  enrollments: MemberGroupClassEnrollment[];

  // Actions
  enrollMemberInGroupClass: (
    memberId: number,
    groupClassId: number,
    groupClassName: string,
    instructor: string,
    date: string,
    time: string,
    room?: string
  ) => void;
  removeMemberFromGroupClass: (memberId: number, groupClassId: number) => void;
  getMemberEnrollments: (memberId: number) => MemberGroupClassEnrollment[];
  removeGroupClassForAllMembers: (groupClassId: number) => void;
  markGroupClassCompleted: (groupClassId: number) => void;
}

export const useMemberGroupClassStore = create<MemberGroupClassStore>(
  (set, get) => ({
    enrollments: [],

    enrollMemberInGroupClass: (
      memberId,
      groupClassId,
      groupClassName,
      instructor,
      date,
      time,
      room = ""
    ) => {
      const { enrollments } = get();
      const existingEnrollment = enrollments.find(
        (e) =>
          e.memberId === memberId &&
          e.groupClassId === groupClassId &&
          e.status === "Aktif"
      );

      if (existingEnrollment) {
        console.log("Üye zaten bu grup dersine kayıtlı");
        return;
      }

      const newEnrollment: MemberGroupClassEnrollment = {
        id: Math.max(...enrollments.map((e) => e.id), 0) + 1,
        memberId,
        groupClassId,
        groupClassName,
        instructor,
        date,
        time,
        room,
        status: "Aktif",
      };

      set({ enrollments: [...enrollments, newEnrollment] });
    },

    removeMemberFromGroupClass: (memberId, groupClassId) => {
      const { enrollments } = get();
      set({
        enrollments: enrollments.filter(
          (e) => !(e.memberId === memberId && e.groupClassId === groupClassId)
        ),
      });
    },

    getMemberEnrollments: (memberId) => {
      const { enrollments } = get();
      return enrollments.filter((e) => e.memberId === memberId);
    },

    removeGroupClassForAllMembers: (groupClassId) => {
      const { enrollments } = get();
      set({
        enrollments: enrollments.filter((e) => e.groupClassId !== groupClassId),
      });
    },

    markGroupClassCompleted: (groupClassId) => {
      const { enrollments } = get();
      set({
        enrollments: enrollments.map((e) =>
          e.groupClassId === groupClassId && e.status === "Aktif"
            ? { ...e, status: "Tamamlandı" }
            : e
        ),
      });
    },
  })
);
