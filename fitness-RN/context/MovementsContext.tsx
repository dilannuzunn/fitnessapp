import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Movement {
  id: string;
  name: string;
  categories: string[];
  description?: string;
  sets?: number; // Set sayısı
  reps?: number; // Tekrar sayısı
}

interface MovementsContextType {
  movements: Movement[];
  categories: string[];
  addMovement: (movement: Movement) => void;
  removeMovement: (id: string) => void;
  updateMovement: (id: string, movement: Partial<Movement>) => void;
  getMovementsByCategory: (category: string) => Movement[];
}

const MovementsContext = createContext<MovementsContextType | undefined>(
  undefined
);

export const MovementsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [movements, setMovements] = useState<Movement[]>([
    {
      id: "1",
      name: "Benchpress",
      categories: ["Göğüs"],
      description: "Göğüs kaslarını çalıştırır",
    },
    {
      id: "2",
      name: "Incline Benchpress",
      categories: ["Göğüs", "Omuz"],
      description: "Üst göğüs kaslarını hedefler",
    },
    {
      id: "3",
      name: "Lat Pulldown",
      categories: ["Sırt"],
      description: "Sırt kaslarını genişletir",
    },
    {
      id: "4",
      name: "Barbell Row",
      categories: ["Sırt", "Omuz"],
      description: "Sırt ve omuz kaslarını çalıştırır",
    },
    {
      id: "5",
      name: "Squat",
      categories: ["Bacak"],
      description: "Bacak kaslarını çalıştırır",
    },
    {
      id: "6",
      name: "Leg Press",
      categories: ["Bacak"],
      description: "Ön bacak kaslarını hedefler",
    },
    {
      id: "7",
      name: "Overhead Press",
      categories: ["Omuz", "Kol"],
      description: "Omuz kaslarını güçlendirir",
    },
    {
      id: "8",
      name: "Lateral Raise",
      categories: ["Omuz"],
      description: "Omuz yanal kaslarını çalıştırır",
    },
    {
      id: "9",
      name: "Barbell Curl",
      categories: ["Kol"],
      description: "Biceps kaslarını geliştirir",
    },
    {
      id: "10",
      name: "Tricep Dips",
      categories: ["Kol"],
      description: "Triceps kaslarını çalıştırır",
    },
  ]);

  const categories = Array.from(
    new Set(movements.flatMap((m) => m.categories))
  ).sort();

  const addMovement = (movement: Movement) => {
    setMovements((prev) => [...prev, movement]);
  };

  const removeMovement = (id: string) => {
    setMovements((prev) => prev.filter((m) => m.id !== id));
  };

  const updateMovement = (id: string, updatedData: Partial<Movement>) => {
    setMovements((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updatedData } : m))
    );
  };

  const getMovementsByCategory = (category: string) => {
    return movements.filter((m) => m.categories.includes(category));
  };

  return (
    <MovementsContext.Provider
      value={{
        movements,
        categories,
        addMovement,
        removeMovement,
        updateMovement,
        getMovementsByCategory,
      }}
    >
      {children}
    </MovementsContext.Provider>
  );
};

export const useMovements = () => {
  const context = useContext(MovementsContext);
  if (!context) {
    throw new Error("useMovements must be used within MovementsProvider");
  }
  return context;
};
