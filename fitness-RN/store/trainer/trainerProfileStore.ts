// store/trainer/trainerProfileStore.ts
import { create } from "zustand";
import {
  trainerProfileService,
  type TrainerProfile,
} from "@/services/trainer/trainerProfileService";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface TrainerProfileStore {
  profile: TrainerProfile | null;
  loading: boolean;
  error: string | null;

  // Actions
  loadProfile: () => Promise<void>;
  updateProfile: (formData: FormData) => Promise<void>;
  uploadProfileImage: (imageUri: string) => Promise<void>;
  clearError: () => void;
}

export const useTrainerProfileStore = create<TrainerProfileStore>(
  (set, get) => ({
    profile: null,
    loading: false,
    error: null,

    loadProfile: async () => {
      set({ loading: true, error: null });
      try {
        // User ID'yi AsyncStorage'dan al
        const userStr = await AsyncStorage.getItem("authUser");
        const user = userStr ? JSON.parse(userStr) : null;
        const userId = user?.kullanici_id || "17"; // fallback

        const profile = await trainerProfileService.getProfile(userId);
        console.log("🔄 Trainer profile loaded to store:", profile);
        set({ profile, loading: false });
      } catch (error: any) {
        console.error("❌ Load trainer profile error:", error);
        set({
          error:
            error instanceof Error
              ? error.message
              : "Profil yüklenemedi",
          loading: false,
        });
      }
    },

    updateProfile: async (formData: FormData) => {
      set({ loading: true, error: null });
      try {
        const userStr = await AsyncStorage.getItem("authUser");
        const user = userStr ? JSON.parse(userStr) : null;
        const userId = user?.kullanici_id || "17";

        await trainerProfileService.updateProfile(userId, formData);
        // Profili yeniden yükle
        await get().loadProfile();
        set({ loading: false });
      } catch (error: any) {
        console.error("❌ Update profile error:", error);
        set({
          error:
            error instanceof Error
              ? error.message
              : "Profil güncellenemedi",
          loading: false,
        });
        throw error; // Component'te alert göstermek için
      }
    },

    uploadProfileImage: async (imageUri: string) => {
      set({ loading: true, error: null });
      try {
        const userStr = await AsyncStorage.getItem("authUser");
        const user = userStr ? JSON.parse(userStr) : null;
        const userId = user?.kullanici_id || "17";

        const newImageUrl = await trainerProfileService.uploadProfileImage(
          userId,
          imageUri
        );

        // Profili güncelle
        if (newImageUrl && get().profile) {
          set((state) => ({
            profile: state.profile
              ? { ...state.profile, profileImage: newImageUrl }
              : null,
            loading: false,
          }));
        } else {
          // Profili yeniden yükle
          await get().loadProfile();
        }
      } catch (error: any) {
        console.error("❌ Upload profile image error:", error);
        set({
          error:
            error instanceof Error
              ? error.message
              : "Fotoğraf yüklenemedi",
          loading: false,
        });
        throw error;
      }
    },

    clearError: () => set({ error: null }),
  })
);
