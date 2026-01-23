import { create } from "zustand";
import {
  movementService,
  type MovementResponse,
} from "@/services/shared/hareketService";

interface MovementStore {
  movements: MovementResponse[];
  loading: boolean;
  error: string | null;

  // Actions
  loadMovements: () => Promise<void>;
  addMovement: (movementData: any) => Promise<void>;
  updateMovement: (id: number, movementData: any) => Promise<void>;
  deleteMovement: (id: number) => Promise<void>;
  getMovementById: (id: number) => MovementResponse | undefined;
  resetMovements: () => void;
}

export const useMovementStore = create<MovementStore>((set, get) => ({
  movements: [],
  loading: false,
  error: null,

  loadMovements: async () => {
    set({ loading: true, error: null });
    try {
      const movements = await movementService.getAllMovements();
      set({ movements, loading: false });
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Hareketler yüklenemedi",
        loading: false,
      });
    }
  },

  addMovement: async (movementData) => {
    try {
      await movementService.createMovement(movementData);
      // Listeyi yeniden yükle
      await get().loadMovements();
    } catch (error) {
      throw error;
    }
  },

  updateMovement: async (id, movementData) => {
    try {
      await movementService.updateMovement(id, movementData);
      // Listeyi yeniden yükle
      await get().loadMovements();
    } catch (error) {
      throw error;
    }
  },

  deleteMovement: async (id) => {
    try {
      await movementService.deleteMovement(id);
      // Local state'ten sil
      set((state) => ({
        movements: state.movements.filter((m) => m.HareketId !== id),
      }));
    } catch (error) {
      throw error;
    }
  },

  resetMovements: () => {
    set({ movements: [], loading: false, error: null });
  },

  getMovementById: (id) => {
    return get().movements.find((m) => m.HareketId === id);
  },
}));
