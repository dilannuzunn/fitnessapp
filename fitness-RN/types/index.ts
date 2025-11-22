// types/index.ts
export interface Exercise {
  id: string;
  name: string;
  category: string;
}

export interface Program {
  id: string;
  name: string;
  exercises: Exercise[];
  createdAt: Date;
}