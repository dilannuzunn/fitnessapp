// store/member/memberProfileStore.ts
import { create } from "zustand";
import {
  memberProfileService,
  type MemberProfile,
} from "@/services/member/memberProfileService";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface MemberProfileStore {
  profile: MemberProfile;
  loading: boolean;
  error: string | null;

  // Actions
  loadProfile: () => Promise<MemberProfile>;
  updateProfile: (data: Partial<MemberProfile>) => Promise<boolean>;
  setProfile: (profile: Partial<MemberProfile>) => void;
}

// Default profile
const defaultProfile: MemberProfile = {
  id: 0,
  name: "",
  email: "",
  phone: "",
  package: "Paket Yok",
  packageDetails: "",
  remainingDays: 0,
  totalVisits: 0,
  status: "pasif",
};

export const useMemberProfileStore = create<MemberProfileStore>((set, get) => ({
  profile: defaultProfile,
  loading: false,
  error: null,

  loadProfile: async () => {
    set({ loading: true, error: null });
    try {
      // Backend'den profil bilgilerini al (boy/kilo dahil)
      const profileData = await memberProfileService.getMyProfile();

      set({ profile: profileData, loading: false });

      // Cache'e kaydet
      await AsyncStorage.setItem("memberProfile", JSON.stringify(profileData));
      
      return profileData;
    } catch (error) {
      console.error("Load profile error:", error);
      set({
        error: error instanceof Error ? error.message : "Profil yüklenemedi",
        loading: false,
      });

      // Cache'den yükle
      try {
        const cached = await AsyncStorage.getItem("memberProfile");
        if (cached) {
          const cachedProfile = JSON.parse(cached);
          set({ profile: cachedProfile });
          return cachedProfile;
        }
      } catch (cacheError) {
        console.error("Cache load error:", cacheError);
      }
      
      throw error;
    }
  },

  updateProfile: async (data: Partial<MemberProfile>) => {
    try {
      // Backend'e güncelleme gönder (boy/kilo dahil)
      await memberProfileService.updateMyProfile(data);

      // Local state'i güncelle
      set((state) => ({
        profile: { ...state.profile, ...data },
      }));

      // Cache'i güncelle
      const updatedProfile = { ...get().profile, ...data };
      await AsyncStorage.setItem(
        "memberProfile",
        JSON.stringify(updatedProfile)
      );

      return true;
    } catch (error) {
      console.error("Update profile error:", error);
      return false;
    }
  },

  setProfile: (data: Partial<MemberProfile>) => {
    set((state) => ({
      profile: { ...state.profile, ...data },
    }));
  },
}));
