import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Trainer {
  id: number;
  name: string;
  specialty: string;
  students: number;
  experience: string;
  status: string;
  gender?: "Erkek" | "Kadın";
  onLeave?: boolean;
  leaveStartDate?: string;
  leaveEndDate?: string;
  photo?: string;
  phone?: string;
  email?: string;
  certification?: string;
  hourlyRate?: string;
  availability?: string[];
  bio?: string;
  offersPrivateLessons?: boolean;
  offersGroupLessons?: boolean;
  monthlyPrivateLessonHours?: number;
}

interface TrainerStorageContextType {
  trainers: Trainer[];
  addTrainer: (trainer: Omit<Trainer, "id">) => void;
  updateTrainer: (id: number, trainerData: Partial<Trainer>) => void;
  deleteTrainer: (id: number) => void;
}

const TrainerStorageContext = createContext<
  TrainerStorageContextType | undefined
>(undefined);

export const useTrainerStorage = () => {
  const context = useContext(TrainerStorageContext);
  if (!context) {
    throw new Error(
      "useTrainerStorage must be used within a TrainerStorageProvider"
    );
  }
  return context;
};

interface TrainerStorageProviderProps {
  children: ReactNode;
}

export const TrainerStorageProvider = ({
  children,
}: TrainerStorageProviderProps) => {
  const [trainers, setTrainers] = useState<Trainer[]>([
    {
      id: 1,
      name: "Ayşe Demir",
      specialty: "Pilates & Mobility",
      students: 24,
      experience: "5 yıl",
      status: "Aktif",
      phone: "0532 123 45 67",
      email: "ayse.demir@didpoolfit.com",
      certification: "Pilates Instruktörü Sertifikası",
      hourlyRate: "150₺/saat",
      availability: ["Pazartesi", "Çarşamba", "Cuma"],
      bio: "5 yıllık deneyime sahip pilates ve mobility uzmanı.",
      offersPrivateLessons: true,
      offersGroupLessons: true,
      monthlyPrivateLessonHours: 8,
    },
    {
      id: 2,
      name: "Mehmet Kaya",
      specialty: "Kuvvet & Kondisyon",
      students: 18,
      experience: "8 yıl",
      status: "Aktif",
      phone: "0543 234 56 78",
      email: "mehmet.kaya@didpoolfit.com",
      certification: "Kuvvet Antrenmanı Uzmanı",
      hourlyRate: "200₺/saat",
      availability: ["Salı", "Perşembe", "Cumartesi"],
      bio: "8 yıllık deneyime sahip kuvvet ve kondisyon antrenörü.",
      offersPrivateLessons: true,
      offersGroupLessons: false,
      monthlyPrivateLessonHours: 12,
    },
    {
      id: 3,
      name: "Dilan Yıldız",
      specialty: "Zumba & Cardio",
      students: 31,
      experience: "3 yıl",
      status: "Aktif",
      phone: "0555 345 67 89",
      email: "dilan.yildiz@didpoolfit.com",
      certification: "Zumba Instruktörü",
      hourlyRate: "120₺/saat",
      availability: ["Pazartesi", "Salı", "Perşembe"],
      bio: "Enerjik ve motivasyonu yüksek zumba antrenörü.",
      offersPrivateLessons: false,
      offersGroupLessons: true,
      monthlyPrivateLessonHours: 0,
    },
    {
      id: 4,
      name: "Emre Özkan",
      specialty: "Yoga & Fitness",
      students: 27,
      experience: "6 yıl",
      status: "İzinli",
      phone: "0534 456 78 90",
      email: "emre.ozkan@didpoolfit.com",
      certification: "Yoga Alliance RYT-200",
      hourlyRate: "180₺/saat",
      availability: ["Çarşamba", "Cuma", "Pazar"],
      bio: "6 yıllık yoga ve fitness deneyimi olan uzman antrenör.",
      offersPrivateLessons: true,
      offersGroupLessons: true,
      monthlyPrivateLessonHours: 10,
    },
    {
      id: 5,
      name: "Selin Çelik",
      specialty: "Boxing & Fitness",
      students: 12,
      experience: "2 yıl",
      status: "Aktif",
      phone: "0546 567 89 01",
      email: "selin.celik@didpoolfit.com",
      certification: "Boks Antrenörlüğü Sertifikası",
      hourlyRate: "130₺/saat",
      availability: ["Salı", "Cuma", "Cumartesi"],
      bio: "Dinamik ve güçlü antrenmanlarıyla tanınan boks antrenörü.",
      offersPrivateLessons: true,
      offersGroupLessons: true,
      monthlyPrivateLessonHours: 6,
    },
    {
      id: 6,
      name: "Burak Demir",
      specialty: "Crossfit",
      students: 22,
      experience: "4 yıl",
      status: "İzinli",
      phone: "0537 678 90 12",
      email: "burak.demir@didpoolfit.com",
      certification: "CrossFit Level 2 Trainer",
      hourlyRate: "170₺/saat",
      availability: ["Pazartesi", "Çarşamba", "Cumartesi"],
      bio: "4 yıllık crossfit deneyimi olan profesyonel antrenör.",
      offersPrivateLessons: true,
      offersGroupLessons: false,
      monthlyPrivateLessonHours: 8,
    },
    {
      id: 7,
      name: "Elif Koç",
      specialty: "Yoga & Pilates",
      students: 15,
      experience: "1 yıl",
      status: "Aktif",
      phone: "0558 789 01 23",
      email: "elif.koc@didpoolfit.com",
      certification: "Temel Yoga Sertifikası",
      hourlyRate: "100₺/saat",
      availability: ["Perşembe", "Cuma", "Pazar"],
      bio: "Genç ve hevesli yoga-pilates antrenörü.",
      offersPrivateLessons: true,
      offersGroupLessons: true,
      monthlyPrivateLessonHours: 4,
    },
  ]);

  const addTrainer = (trainerData: Omit<Trainer, "id">) => {
    const newTrainer: Trainer = {
      ...trainerData,
      id: Math.max(...trainers.map((t) => t.id), 0) + 1,
      students: 0,
    };
    setTrainers((prev) => [...prev, newTrainer]);
  };

  const updateTrainer = (id: number, trainerData: Partial<Trainer>) => {
    setTrainers((prev) =>
      prev.map((trainer) =>
        trainer.id === id ? { ...trainer, ...trainerData } : trainer
      )
    );
  };

  const deleteTrainer = (id: number) => {
    setTrainers((prev) => prev.filter((trainer) => trainer.id !== id));
  };

  return (
    <TrainerStorageContext.Provider
      value={{
        trainers,
        addTrainer,
        updateTrainer,
        deleteTrainer,
      }}
    >
      {children}
    </TrainerStorageContext.Provider>
  );
};
