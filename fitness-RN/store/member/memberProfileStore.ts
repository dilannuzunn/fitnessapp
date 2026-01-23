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
  profilePhoto: null,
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

      // Cache'deki eski profil bilgisini al
      const cached = await AsyncStorage.getItem("memberProfile");
      const cachedProfile = cached ? JSON.parse(cached) : null;

      // Paket bilgisi null ise, cache'deki eski değeri koru
      // Fotoğraf da eğer backend'den gelmemişse cache'deki değeri koru
      const mergedProfile = {
        ...profileData,
        package: profileData.package || cachedProfile?.package || "Paket Yok",
        packageDetails:
          profileData.packageDetails || cachedProfile?.packageDetails || "",
        remainingDays:
          profileData.remainingDays ?? cachedProfile?.remainingDays ?? 0,
        profilePhoto:
          profileData.profilePhoto || cachedProfile?.profilePhoto || null,
      };

      console.log("=== Merged Profile ===");
      console.log("Backend profilePhoto:", profileData.profilePhoto);
      console.log("Final profilePhoto:", mergedProfile.profilePhoto);

      set({ profile: mergedProfile, loading: false });

      // Cache'e kaydet
      await AsyncStorage.setItem(
        "memberProfile",
        JSON.stringify(mergedProfile),
      );

      return mergedProfile;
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
      const fotoUrl = await memberProfileService.updateMyProfile(data);

      // Backend'den dönen fotoğraf URL'sini kullan
      const updatedData = { ...data };
      if (fotoUrl) {
        updatedData.profilePhoto = fotoUrl;
      }

      // Local state'i güncelle
      set((state) => ({
        profile: { ...state.profile, ...updatedData },
      }));

      // Cache'i güncelle
      const updatedProfile = { ...get().profile, ...updatedData };
      await AsyncStorage.setItem(
        "memberProfile",
        JSON.stringify(updatedProfile),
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
