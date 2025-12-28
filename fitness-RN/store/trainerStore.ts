import { create } from "zustand";
import {
  trainerService,
  type Trainer,
  mapTrainerResponseToFrontend,
} from "@/services/admin/antrenorService";

interface TrainerStore {
  trainers: Trainer[];
  loading: boolean;
  error: string | null;

  // Actions
  loadTrainers: () => Promise<void>;
  loadAvailableTrainers: () => Promise<void>;
  addTrainer: (trainerData: any) => Promise<void>;
  updateTrainer: (id: number, trainerData: any) => Promise<void>;
  deleteTrainer: (id: number) => Promise<void>;
  getTrainerById: (id: number) => Trainer | undefined;
  updateTrainerLocally: (id: number, updatedData: any) => void;
  clearError: () => void;
}

export const useTrainerStore = create<TrainerStore>((set, get) => ({
  trainers: [],
  loading: false,
  error: null,

  loadTrainers: async () => {
    set({ loading: true, error: null });
    try {
      const data = await trainerService.getAllTrainers();
      console.log(
        "Raw trainer data from backend:",
        JSON.stringify(data, null, 2)
      );
      const mappedTrainers = data.map(mapTrainerResponseToFrontend);
      console.log("Mapped trainers:", JSON.stringify(mappedTrainers, null, 2));
      set({ trainers: mappedTrainers, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  loadAvailableTrainers: async () => {
    set({ loading: true, error: null });
    try {
      const data = await trainerService.getAvailableTrainers();
      const mappedTrainers = data.map(mapTrainerResponseToFrontend);
      set({ trainers: mappedTrainers, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addTrainer: async (trainerData) => {
    set({ loading: true, error: null });
    try {
      const result = await trainerService.addTrainer(trainerData);
      // Listeyi yeniden yükle
      await get().loadTrainers();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateTrainer: async (id, trainerData) => {
    set({ loading: true, error: null });
    try {
      await trainerService.updateTrainer(id, trainerData);
      set((state) => ({
        trainers: state.trainers.map((t) =>
          t.id === id ? { ...t, ...trainerData } : t
        ),
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteTrainer: async (id) => {
    set({ loading: true, error: null });
    try {
      await trainerService.deleteTrainer(id);
      set((state) => ({
        trainers: state.trainers.filter((t) => t.id !== id),
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  getTrainerById: (id) => {
    return get().trainers.find((t) => t.id === id);
  },

  updateTrainerLocally: (id, frontendData) => {
    set((state) => {
      const updatedList = state.trainers.map((t) => {
        if (t.id === id) {
          // FrontendData, Modal'dan gelen temiz objedir.
          // Store'daki Trainer yapısına (mapTrainerResponseToFrontend çıktısına) benzetiyoruz.
          return {
            ...t,
            name: `${frontendData.firstName} ${frontendData.lastName}`,
            email: frontendData.email,
            phone: frontendData.phone,
            specialty: frontendData.specialties?.join(", ") || t.specialty,
            specialties: frontendData.specialties,
            availability: frontendData.availability,
            status: frontendData.onLeave ? "İzinli" : "Aktif",
            onLeave: frontendData.onLeave,
            hourlyRate: frontendData.hourlyRate,
            experience: frontendData.experience,
            // Fotoğraf: Yeni yüklenen varsa (uri) > Yoksa eski URL
            photo: frontendData.photo?.uri || frontendData.photoUrl || t.photo,
            gender: frontendData.gender,
          };
        }
        return t;
      });
      return { trainers: updatedList };
    });
  },

  clearError: () => set({ error: null }),
}));
