import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  description: string;
}

interface Program {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
  addedDate?: string;
}

interface UserProgramsStore {
  addedPrograms: Program[];

  // Actions
  addProgram: (program: Program) => void;
  removeProgram: (programId: string) => void;
  isProgramAdded: (programId: string) => boolean;
  loadPrograms: () => void;
}

export const useUserProgramsStore = create<UserProgramsStore>()(
  persist(
    (set, get) => ({
      addedPrograms: [],

      addProgram: (program) => {
        const { addedPrograms } = get();

        // Eğer program zaten eklenmişse, tekrar ekleme
        if (addedPrograms.some((p) => p.id === program.id)) {
          return;
        }

        const programWithDate = {
          ...program,
          addedDate: new Date().toLocaleDateString("tr-TR"),
        };

        set({ addedPrograms: [...addedPrograms, programWithDate] });
      },

      removeProgram: (programId) => {
        const { addedPrograms } = get();
        set({ addedPrograms: addedPrograms.filter((p) => p.id !== programId) });
      },

      isProgramAdded: (programId) => {
        const { addedPrograms } = get();
        return addedPrograms.some((p) => p.id === programId);
      },

      loadPrograms: () => {
        // Store otomatik olarak AsyncStorage'dan yüklenecek
      },
    }),
    {
      name: "user-programs-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
