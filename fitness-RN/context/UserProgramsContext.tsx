import React, { createContext, useContext, useState, ReactNode } from "react";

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

interface UserProgramsContextType {
  addedPrograms: Program[];
  addProgram: (program: Program) => void;
  removeProgram: (programId: string) => void;
  isProgramAdded: (programId: string) => boolean;
}

const UserProgramsContext = createContext<UserProgramsContextType | undefined>(
  undefined
);

export const useUserPrograms = () => {
  const context = useContext(UserProgramsContext);
  if (!context) {
    throw new Error(
      "useUserPrograms must be used within a UserProgramsProvider"
    );
  }
  return context;
};

interface UserProgramsProviderProps {
  children: ReactNode;
}

export const UserProgramsProvider = ({
  children,
}: UserProgramsProviderProps) => {
  const [addedPrograms, setAddedPrograms] = useState<Program[]>([]);

  const addProgram = (program: Program) => {
    const programWithDate = {
      ...program,
      addedDate: new Date().toLocaleDateString("tr-TR"),
    };
    setAddedPrograms((prev) => {
      // Eğer program zaten eklenmişse, tekrar ekleme
      if (prev.some((p) => p.id === program.id)) {
        return prev;
      }
      return [...prev, programWithDate];
    });
  };

  const removeProgram = (programId: string) => {
    setAddedPrograms((prev) => prev.filter((p) => p.id !== programId));
  };

  const isProgramAdded = (programId: string) => {
    return addedPrograms.some((p) => p.id === programId);
  };

  return (
    <UserProgramsContext.Provider
      value={{
        addedPrograms,
        addProgram,
        removeProgram,
        isProgramAdded,
      }}
    >
      {children}
    </UserProgramsContext.Provider>
  );
};
