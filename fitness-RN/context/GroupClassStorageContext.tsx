import React, { createContext, useContext, useState, ReactNode } from "react";

export interface GroupClass {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  days: string[];
  capacity: number;
  currentCapacity: number;
  instructor: string;
  status: "Düzenle";
}

interface GroupClassStorageContextType {
  groupClasses: GroupClass[];
  addGroupClass: (groupClass: Omit<GroupClass, "id">) => void;
  updateGroupClass: (id: number, groupClassData: Partial<GroupClass>) => void;
  deleteGroupClass: (id: number) => void;
  enrollMemberInClass: (classId: number) => void;
  removeMemberFromClass: (classId: number) => void;
}

const GroupClassStorageContext = createContext<
  GroupClassStorageContextType | undefined
>(undefined);

export const useGroupClassStorage = () => {
  const context = useContext(GroupClassStorageContext);
  if (!context) {
    throw new Error(
      "useGroupClassStorage must be used within a GroupClassStorageProvider"
    );
  }
  return context;
};

interface GroupClassStorageProviderProps {
  children: ReactNode;
}

export const GroupClassStorageProvider = ({
  children,
}: GroupClassStorageProviderProps) => {
  const [groupClasses, setGroupClasses] = useState<GroupClass[]>([
    {
      id: 1,
      name: "Pilates",
      startTime: "09:00",
      endTime: "10:00",
      days: ["Pazartesi", "Çarşamba"],
      capacity: 15,
      currentCapacity: 12,
      instructor: "Ayşe Yılmaz",
      status: "Düzenle",
    },
    {
      id: 2,
      name: "Yoga",
      startTime: "11:00",
      endTime: "12:00",
      days: ["Salı", "Perşembe"],
      capacity: 12,
      currentCapacity: 8,
      instructor: "Mehmet Kaya",
      status: "Düzenle",
    },
    {
      id: 3,
      name: "Crossfit",
      startTime: "18:00",
      endTime: "19:00",
      days: ["Çarşamba", "Cuma"],
      capacity: 20,
      currentCapacity: 15,
      instructor: "Fatma Şahin",
      status: "Düzenle",
    },
    {
      id: 4,
      name: "Zumba",
      startTime: "19:30",
      endTime: "20:30",
      days: ["Perşembe"],
      capacity: 15,
      currentCapacity: 10,
      instructor: "Selin Arslan",
      status: "Düzenle",
    },
    {
      id: 5,
      name: "Body Pump",
      startTime: "07:00",
      endTime: "08:00",
      days: ["Cuma"],
      capacity: 10,
      currentCapacity: 6,
      instructor: "Ali Çelik",
      status: "Düzenle",
    },
  ]);

  const addGroupClass = (groupClass: Omit<GroupClass, "id">) => {
    const newGroupClass: GroupClass = {
      ...groupClass,
      id: Math.max(...groupClasses.map((c) => c.id), 0) + 1,
    };
    setGroupClasses((prev) => [...prev, newGroupClass]);
  };

  const updateGroupClass = (
    id: number,
    groupClassData: Partial<GroupClass>
  ) => {
    setGroupClasses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...groupClassData } : c))
    );
  };

  const deleteGroupClass = (id: number) => {
    setGroupClasses((prev) => prev.filter((c) => c.id !== id));
  };

  const enrollMemberInClass = (classId: number) => {
    setGroupClasses((prev) =>
      prev.map((c) => {
        if (c.id === classId && c.currentCapacity < c.capacity) {
          return { ...c, currentCapacity: c.currentCapacity + 1 };
        }
        return c;
      })
    );
  };

  const removeMemberFromClass = (classId: number) => {
    setGroupClasses((prev) =>
      prev.map((c) => {
        if (c.id === classId && c.currentCapacity > 0) {
          return { ...c, currentCapacity: c.currentCapacity - 1 };
        }
        return c;
      })
    );
  };

  return (
    <GroupClassStorageContext.Provider
      value={{
        groupClasses,
        addGroupClass,
        updateGroupClass,
        deleteGroupClass,
        enrollMemberInClass,
        removeMemberFromClass,
      }}
    >
      {children}
    </GroupClassStorageContext.Provider>
  );
};
