import React, { createContext, useContext, useState, ReactNode } from "react";

export interface PrivateLesson {
  id: number;
  date: string;
  time: string;
  room: string;
  member: string;
  memberPhone?: string;
  trainer: string;
  status: "Planlandı" | "Onaylandı" | "Tamamlandı" | "İptal";
  bookingDate: string;
  goal?: string;
  duration?: string;
  trainerId?: number;
  memberId?: number;
}

export interface MemberPrivateLesson {
  id: number;
  trainer: string;
  trainerSpecialty: string;
  date: string;
  time: string;
  room: string;
  status: "Planlandı" | "Onaylandı" | "Tamamlandı" | "İptal";
  bookingDate: string;
  goal?: string;
  duration?: string;
  trainerId?: number;
}

interface PrivateLessonStorageContextType {
  privateLessons: PrivateLesson[];
  addPrivateLesson: (lesson: Omit<PrivateLesson, "id">) => void;
  updatePrivateLesson: (id: number, lessonData: Partial<PrivateLesson>) => void;
  deletePrivateLesson: (id: number) => void;
  cancelLessonByTrainer: (lessonId: number, trainerId: number) => void;
  getMemberLessons: (memberId: number) => MemberPrivateLesson[];
  getTrainerLessons: (trainerId: number) => PrivateLesson[];
}

const PrivateLessonStorageContext = createContext<
  PrivateLessonStorageContextType | undefined
>(undefined);

export const usePrivateLessonStorage = () => {
  const context = useContext(PrivateLessonStorageContext);
  if (!context) {
    throw new Error(
      "usePrivateLessonStorage must be used within a PrivateLessonStorageProvider"
    );
  }
  return context;
};

interface PrivateLessonStorageProviderProps {
  children: ReactNode;
}

export const PrivateLessonStorageProvider = ({
  children,
}: PrivateLessonStorageProviderProps) => {
  const [privateLessons, setPrivateLessons] = useState<PrivateLesson[]>([
    {
      id: 1,
      date: "30 Kasım 2025",
      time: "14:00 - 15:00",
      room: "Özel Ders Salonu 1",
      member: "Masi Ramezanzade",
      memberPhone: "0555 123 45 67",
      trainer: "Mehmet Kaya",
      status: "Onaylandı",
      bookingDate: "2025-11-25",
      goal: "Kas geliştirme",
      duration: "60 dk",
      trainerId: 2,
      memberId: 1,
    },
    {
      id: 2,
      date: "2 Aralık 2025",
      time: "10:00 - 10:45",
      room: "Özel Ders Salonu 2",
      member: "Masi Ramezanzade",
      memberPhone: "0555 123 45 67",
      trainer: "Ayşe Demir",
      status: "Planlandı",
      bookingDate: "2025-11-28",
      goal: "Postür düzeltme",
      duration: "45 dk",
      trainerId: 1,
      memberId: 1,
    },
    {
      id: 3,
      date: "25 Kasım 2025",
      time: "16:00 - 17:00",
      room: "Özel Ders Salonu 1",
      member: "Ali Çelik",
      memberPhone: "0532 987 65 43",
      trainer: "Emre Özkan",
      status: "Tamamlandı",
      bookingDate: "2025-11-20",
      goal: "Esneklik artırma",
      duration: "60 dk",
      trainerId: 4,
      memberId: 2,
    },
  ]);

  const addPrivateLesson = (lesson: Omit<PrivateLesson, "id">) => {
    const newLesson: PrivateLesson = {
      ...lesson,
      id: Math.max(...privateLessons.map((l) => l.id), 0) + 1,
    };
    setPrivateLessons((prev) => [...prev, newLesson]);
  };

  const updatePrivateLesson = (
    id: number,
    lessonData: Partial<PrivateLesson>
  ) => {
    setPrivateLessons((prev) =>
      prev.map((lesson) =>
        lesson.id === id ? { ...lesson, ...lessonData } : lesson
      )
    );
  };

  const deletePrivateLesson = (id: number) => {
    setPrivateLessons((prev) => prev.filter((lesson) => lesson.id !== id));
  };

  // Antrenör ders iptal ettiğinde tüm üyelerden silinir
  const cancelLessonByTrainer = (lessonId: number, trainerId: number) => {
    setPrivateLessons((prev) =>
      prev.map((lesson) => {
        if (lesson.id === lessonId && lesson.trainerId === trainerId) {
          return { ...lesson, status: "İptal" as const };
        }
        return lesson;
      })
    );
  };

  // Belirli üyenin derslerini getir
  const getMemberLessons = (memberId: number): MemberPrivateLesson[] => {
    return privateLessons
      .filter(
        (lesson) => lesson.memberId === memberId && lesson.status !== "İptal"
      )
      .map((lesson) => ({
        id: lesson.id,
        trainer: lesson.trainer,
        trainerSpecialty: getTrainerSpecialty(lesson.trainerId || 0),
        date: lesson.date,
        time: lesson.time,
        room: lesson.room,
        status: lesson.status,
        bookingDate: lesson.bookingDate,
        goal: lesson.goal,
        duration: lesson.duration,
        trainerId: lesson.trainerId,
      }));
  };

  // Belirli antrenörün derslerini getir
  const getTrainerLessons = (trainerId: number): PrivateLesson[] => {
    return privateLessons.filter(
      (lesson) => lesson.trainerId === trainerId && lesson.status !== "İptal"
    );
  };

  // Antrenör uzmanlık alanını getir (gerçek uygulamada trainer context'inden gelecek)
  const getTrainerSpecialty = (trainerId: number): string => {
    const specialties: { [key: number]: string } = {
      1: "Pilates & Mobility",
      2: "Kuvvet & Kondisyon",
      3: "Zumba & Cardio",
      4: "Yoga & Fitness",
      5: "Boxing & Fitness",
    };
    return specialties[trainerId] || "Fitness";
  };

  return (
    <PrivateLessonStorageContext.Provider
      value={{
        privateLessons,
        addPrivateLesson,
        updatePrivateLesson,
        deletePrivateLesson,
        cancelLessonByTrainer,
        getMemberLessons,
        getTrainerLessons,
      }}
    >
      {children}
    </PrivateLessonStorageContext.Provider>
  );
};
