import React, { createContext, useContext, useState, ReactNode } from "react";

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

interface MemberGroupClassContextType {
  enrollments: MemberGroupClassEnrollment[];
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

const MemberGroupClassContext = createContext<
  MemberGroupClassContextType | undefined
>(undefined);

export const useMemberGroupClass = () => {
  const context = useContext(MemberGroupClassContext);
  if (!context) {
    throw new Error(
      "useMemberGroupClass must be used within a MemberGroupClassProvider"
    );
  }
  return context;
};

interface MemberGroupClassProviderProps {
  children: ReactNode;
}

export const MemberGroupClassProvider = ({
  children,
}: MemberGroupClassProviderProps) => {
  const [enrollments, setEnrollments] = useState<MemberGroupClassEnrollment[]>([
    {
      id: 1,
      memberId: 1, // Masi Ramezanzade'nin ID'si
      groupClassId: 1,
      groupClassName: "Pilates",
      instructor: "Ayşe Yılmaz",
      date: "Pazartesi",
      time: "09:00 - 10:00",
      room: "Studio 1",
      status: "Aktif",
    },
    {
      id: 2,
      memberId: 1,
      groupClassId: 2,
      groupClassName: "Yoga",
      instructor: "Mehmet Kaya",
      date: "Salı",
      time: "11:00 - 12:00",
      room: "Studio 2",
      status: "Aktif",
    },
    {
      id: 3,
      memberId: 1,
      groupClassId: 4,
      groupClassName: "Zumba",
      instructor: "Selin Arslan",
      date: "Perşembe",
      time: "19:30 - 20:30",
      room: "Studio 3",
      status: "Tamamlandı",
    },
    // Diğer üyeler için kayıtlar
    {
      id: 4,
      memberId: 2,
      groupClassId: 1,
      groupClassName: "Pilates",
      instructor: "Ayşe Yılmaz",
      date: "Pazartesi",
      time: "09:00 - 10:00",
      room: "Studio 1",
      status: "Aktif",
    },
  ]);

  const enrollMemberInGroupClass = (
    memberId: number,
    groupClassId: number,
    groupClassName: string,
    instructor: string,
    date: string,
    time: string,
    room: string = "Studio"
  ) => {
    // Zaten kayıtlı mı kontrol et
    const existingEnrollment = enrollments.find(
      (enrollment) =>
        enrollment.memberId === memberId &&
        enrollment.groupClassId === groupClassId &&
        enrollment.status === "Aktif"
    );

    if (!existingEnrollment) {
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
      setEnrollments((prev) => [...prev, newEnrollment]);
    }
  };

  const removeMemberFromGroupClass = (
    memberId: number,
    groupClassId: number
  ) => {
    setEnrollments((prev) =>
      prev.map((enrollment) => {
        if (
          enrollment.memberId === memberId &&
          enrollment.groupClassId === groupClassId &&
          enrollment.status === "Aktif"
        ) {
          return { ...enrollment, status: "İptal" as const };
        }
        return enrollment;
      })
    );
  };

  const getMemberEnrollments = (
    memberId: number
  ): MemberGroupClassEnrollment[] => {
    return enrollments.filter(
      (enrollment) =>
        enrollment.memberId === memberId && enrollment.status === "Aktif"
    );
  };

  // Admin/antrenör grup dersi sildiğinde tüm üyelerden kaldır
  const removeGroupClassForAllMembers = (groupClassId: number) => {
    setEnrollments((prev) =>
      prev.map((enrollment) => {
        if (enrollment.groupClassId === groupClassId) {
          return { ...enrollment, status: "İptal" as const };
        }
        return enrollment;
      })
    );
  };

  // Grup dersi tamamlandığında işaretle
  const markGroupClassCompleted = (groupClassId: number) => {
    setEnrollments((prev) =>
      prev.map((enrollment) => {
        if (
          enrollment.groupClassId === groupClassId &&
          enrollment.status === "Aktif"
        ) {
          return { ...enrollment, status: "Tamamlandı" as const };
        }
        return enrollment;
      })
    );
  };

  return (
    <MemberGroupClassContext.Provider
      value={{
        enrollments,
        enrollMemberInGroupClass,
        removeMemberFromGroupClass,
        getMemberEnrollments,
        removeGroupClassForAllMembers,
        markGroupClassCompleted,
      }}
    >
      {children}
    </MemberGroupClassContext.Provider>
  );
};
