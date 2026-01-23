import { create } from "zustand";

interface UserProfile {
  id?: number;
  name: string;
  gender: string;
  birthDate: string;
  weight: string;
  height: string;
  age?: number;
  email?: string;
  phone?: string;
  package?: string;
  status?: string;
  remainingDays?: number;
  totalVisits?: number;
}

interface UserProfileStore {
  profile: UserProfile;

  // Actions
  updateProfile: (newProfile: Partial<UserProfile>) => void;
  setProfileFromMember: (memberData: any) => void;
  clearProfile: () => void;
}

const initialProfile: UserProfile = {
  id: undefined,
  name: "",
  gender: "",
  birthDate: "",
  weight: "",
  height: "",
  package: "",
  status: "",
  remainingDays: 0,
  totalVisits: 0,
};

const calculateAge = (birthDate: string): number => {
  if (!birthDate) return 0;

  try {
    const [day, month, year] = birthDate.split("/").map(Number);

    if (isNaN(day) || isNaN(month) || isNaN(year)) {
      console.warn("Invalid birthDate format:", birthDate);
      return 0;
    }

    const today = new Date();
    const birth = new Date(year, month - 1, day);

    if (isNaN(birth.getTime())) {
      console.warn("Invalid date:", birthDate);
      return 0;
    }

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age >= 0 && age <= 150 ? age : 0;
  } catch (error) {
    console.warn("Error calculating age:", error);
    return 0;
  }
};

export const useUserProfileStore = create<UserProfileStore>((set, get) => ({
  profile: initialProfile,

  updateProfile: (newProfile) => {
    set((state) => {
      const updated = { ...state.profile, ...newProfile };
      if (newProfile.birthDate) {
        updated.age = calculateAge(newProfile.birthDate);
      }
      return { profile: updated };
    });
  },

  setProfileFromMember: (memberData) => {
    const profile: UserProfile = {
      id: memberData.id,
      name: memberData.name || "",
      gender: memberData.gender || "",
      birthDate: memberData.birthDate || "",
      weight: memberData.weight || "",
      height: memberData.height || "",
      email: memberData.email || "",
      phone: memberData.phone || "",
      package: memberData.package || "",
      status: memberData.status || "",
      remainingDays: memberData.remainingDays || 0,
      totalVisits: memberData.totalVisits || 0,
    };

    if (profile.birthDate) {
      profile.age = calculateAge(profile.birthDate);
    }

    set({ profile });
  },

  clearProfile: () => {
    set({ profile: initialProfile });
  },
}));
