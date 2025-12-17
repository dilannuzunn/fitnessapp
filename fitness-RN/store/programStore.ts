import { create } from "zustand";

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

interface ProgramStore {
  programs: Program[];
  templatePrograms: Program[];

  // Actions
  addProgram: (program: Program) => void;
  removeProgram: (id: string) => void;
  updateProgram: (id: string, updatedProgram: Partial<Program>) => void;
  getProgram: (id: string) => Program | undefined;
  saveAsTemplate: (programId: string) => void;
  deleteTemplate: (templateId: string) => void;
  createTemplateProgram: (program: Omit<Program, "id" | "createdAt">) => void;
}

export const useProgramStore = create<ProgramStore>((set, get) => ({
  programs: [],
  templatePrograms: [],

  addProgram: (program) => {
    const newProgram = {
      ...program,
      id: `program-${Date.now()}`,
      createdAt: new Date(),
      isTemplate: false,
    };
    set((state) => ({ programs: [...state.programs, newProgram] }));
  },

  removeProgram: (id) => {
    set((state) => ({
      programs: state.programs.filter((program) => program.id !== id),
    }));
  },

  updateProgram: (id, updatedProgram) => {
    set((state) => ({
      programs: state.programs.map((program) =>
        program.id === id ? { ...program, ...updatedProgram } : program
      ),
    }));
  },

  getProgram: (id) => {
    const { programs, templatePrograms } = get();
    return (
      programs.find((p) => p.id === id) ||
      templatePrograms.find((p) => p.id === id)
    );
  },

  saveAsTemplate: (programId) => {
    const { programs, templatePrograms } = get();
    const program = programs.find((p) => p.id === programId);

    if (program) {
      const template: Program = {
        ...program,
        id: `template-${Date.now()}`,
        isTemplate: true,
        createdAt: new Date(),
      };
      set({ templatePrograms: [...templatePrograms, template] });
    }
  },

  deleteTemplate: (templateId) => {
    set((state) => ({
      templatePrograms: state.templatePrograms.filter(
        (t) => t.id !== templateId
      ),
    }));
  },

  createTemplateProgram: (program) => {
    const newTemplate: Program = {
      ...program,
      id: `template-${Date.now()}`,
      createdAt: new Date(),
      isTemplate: true,
    };
    set((state) => ({
      templatePrograms: [...state.templatePrograms, newTemplate],
    }));
  },
}));
