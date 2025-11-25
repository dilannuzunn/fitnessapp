// contexts/ProgramContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

interface Exercise {
  id: string;
  name: string;
  category: string;
}

interface Program {
  id: string;
  name: string;
  exercises: Exercise[];
  createdAt: Date;
  isTemplate?: boolean;
}

interface ProgramContextType {
  programs: Program[];
  templatePrograms: Program[];
  addProgram: (program: Omit<Program, "id" | "createdAt">) => void;
  deleteProgram: (id: string) => void;
  deleteTemplate: (id: string) => void;
  saveAsTemplate: (programId: string) => void;
}

const ProgramContext = createContext<ProgramContextType | undefined>(undefined);

export function ProgramProvider({ children }: { children: ReactNode }) {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [templatePrograms, setTemplatePrograms] = useState<Program[]>([]);

  console.log("🔄 ProgramProvider render:", {
    programsCount: programs.length,
    templateCount: templatePrograms.length,
  });

  const addProgram = (programData: Omit<Program, "id" | "createdAt">) => {
    console.log("📥 addProgram çağrıldı:", programData);

    const newProgram: Program = {
      ...programData,
      id: Date.now().toString(),
      createdAt: new Date(),
    };

    console.log("🆕 Yeni program oluşturuldu:", newProgram);

    if (programData.isTemplate) {
      console.log("🎯 Template programs'a ekleniyor...");
      setTemplatePrograms((prev) => {
        const updated = [...prev, newProgram];
        console.log("✅ Template programs güncellendi:", updated);
        return updated;
      });
    } else {
      console.log("📝 Normal programs'a ekleniyor...");
      setPrograms((prev) => [...prev, newProgram]);
    }
  };

  const deleteProgram = (id: string) => {
    setPrograms((prev) => prev.filter((p) => p.id !== id));
  };

  const deleteTemplate = (id: string) => {
    console.log("🗑️ Template siliniyor:", id);
    setTemplatePrograms((prev) => prev.filter((p) => p.id !== id));
  };

  const saveAsTemplate = (programId: string) => {
    const program = programs.find((p) => p.id === programId);
    if (program) {
      const template: Program = {
        ...program,
        id: Date.now().toString(),
        isTemplate: true,
        createdAt: new Date(),
      };
      setTemplatePrograms((prev) => [...prev, template]);
    }
  };

  return (
    <ProgramContext.Provider
      value={{
        programs,
        templatePrograms,
        addProgram,
        deleteProgram,
        deleteTemplate,
        saveAsTemplate,
      }}
    >
      {children}
    </ProgramContext.Provider>
  );
}

export const usePrograms = () => {
  const context = useContext(ProgramContext);
  if (!context) {
    throw new Error("usePrograms must be used within ProgramProvider");
  }
  return context;
};
