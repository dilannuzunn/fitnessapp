// contexts/ProgramContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Exercise {
  id: string;
  name: string;
  category: string;
  sets?: number;
  reps?: number;
  weight?: number;
  duration?: string;
}

export interface Program {
  id: string;
  name: string;
  description?: string;
  exercises: Exercise[];
  duration?: string;
  difficulty?: "Kolay" | "Orta" | "Zor";
  category?: string;
  createdAt: Date;
  isTemplate?: boolean;
}

interface ProgramContextType {
  programs: Program[];
  templatePrograms: Program[];
  addProgram: (program: Program) => void;
  removeProgram: (id: string) => void;
  updateProgram: (id: string, updatedProgram: Partial<Program>) => void;
  getProgram: (id: string) => Program | undefined;
  saveAsTemplate: (programId: string) => void;
  deleteTemplate: (templateId: string) => void;
  createTemplateProgram: (program: Omit<Program, "id" | "createdAt">) => void;
}

const ProgramContext = createContext<ProgramContextType | undefined>(undefined);

// Örnek hazır programlar
const defaultTemplatePrograms: Program[] = [
  {
    id: "template-1",
    name: "Başlangıç Full Body",
    description: "Yeni başlayanlar için tam vücut antrenmanı",
    exercises: [
      { id: "ex1", name: "Push-ups", category: "Göğüs" },
      { id: "ex2", name: "Squats", category: "Bacaklar" },
      { id: "ex3", name: "Plank", category: "Karın" },
      { id: "ex4", name: "Pull-ups", category: "Sırt" },
    ],
    createdAt: new Date(),
    isTemplate: true,
  },
  {
    id: "template-2",
    name: "HIIT Cardio",
    description: "Yoğun kardiyovasküler antrenman",
    exercises: [
      { id: "ex5", name: "Burpees", category: "Full Body" },
      { id: "ex6", name: "Mountain Climbers", category: "Full Body" },
      { id: "ex7", name: "Jumping Jacks", category: "Full Body" },
      { id: "ex8", name: "High Knees", category: "Full Body" },
    ],
    createdAt: new Date(),
    isTemplate: true,
  },
];

export const ProgramProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [templatePrograms, setTemplatePrograms] = useState<Program[]>(
    defaultTemplatePrograms
  );

  const addProgram = (program: Program) => {
    const newProgram = {
      ...program,
      id: `program-${Date.now()}`,
      createdAt: new Date(),
      isTemplate: false,
    };
    setPrograms((prev) => [...prev, newProgram]);
  };

  const removeProgram = (id: string) => {
    setPrograms((prev) => prev.filter((program) => program.id !== id));
  };

  const updateProgram = (id: string, updatedProgram: Partial<Program>) => {
    setPrograms((prev) =>
      prev.map((program) =>
        program.id === id ? { ...program, ...updatedProgram } : program
      )
    );
  };

  const getProgram = (id: string) => {
    const allPrograms = [...programs, ...templatePrograms];
    return allPrograms.find((program) => program.id === id);
  };

  const saveAsTemplate = (programId: string) => {
    const program = programs.find((p) => p.id === programId);
    if (program) {
      const templateProgram: Program = {
        ...program,
        id: `template-${Date.now()}`,
        isTemplate: true,
        createdAt: new Date(),
      };
      setTemplatePrograms((prev) => [...prev, templateProgram]);
    }
  };

  const deleteTemplate = (templateId: string) => {
    setTemplatePrograms((prev) =>
      prev.filter((template) => template.id !== templateId)
    );
  };

  const createTemplateProgram = (
    program: Omit<Program, "id" | "createdAt">
  ) => {
    const newTemplate: Program = {
      ...program,
      id: `template-${Date.now()}`,
      createdAt: new Date(),
      isTemplate: true,
    };
    setTemplatePrograms((prev) => [...prev, newTemplate]);
  };

  const contextValue: ProgramContextType = {
    programs,
    templatePrograms,
    addProgram,
    removeProgram,
    updateProgram,
    getProgram,
    saveAsTemplate,
    deleteTemplate,
    createTemplateProgram,
  };

  return (
    <ProgramContext.Provider value={contextValue}>
      {children}
    </ProgramContext.Provider>
  );
};

export const usePrograms = () => {
  const context = useContext(ProgramContext);
  if (context === undefined) {
    throw new Error("usePrograms must be used within ProgramProvider");
  }
  return context;
};
