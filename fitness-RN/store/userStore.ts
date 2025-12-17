import { create } from "zustand";

export interface UserProfile {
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

interface UserStore {
  profile: UserProfile;
  updateProfile: (newProfile: Partial<UserProfile>) => void;
  setProfileFromMember: (memberData: any) => void;
  clearProfile: () => void;
}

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

export const useUserStore = create<UserStore>((set) => ({
  profile: {
    name: "",
    gender: "",
    birthDate: "",
    weight: "",
    height: "",
    package: "",
    status: "",
    remainingDays: 0,
    totalVisits: 0,
  },

  updateProfile: (newProfile) =>
    set((state) => {
      const updated = { ...state.profile, ...newProfile };
      if (newProfile.birthDate) {
        updated.age = calculateAge(newProfile.birthDate);
      }
      return { profile: updated };
    }),

  setProfileFromMember: (memberData) =>
    set((state) => ({
      profile: {
        ...state.profile,
        name: memberData.name || state.profile.name,
        phone: memberData.phone || state.profile.phone,
        email: memberData.email || state.profile.email,
        birthDate: memberData.birthDate || state.profile.birthDate,
        gender: memberData.gender || state.profile.gender,
        weight: memberData.weight || state.profile.weight,
        height: memberData.height || state.profile.height,
        package: memberData.package || state.profile.package,
        status: memberData.status || state.profile.status,
        remainingDays:
          typeof memberData.remainingDays === "number" &&
          !isNaN(memberData.remainingDays)
            ? memberData.remainingDays
            : state.profile.remainingDays || 0,
        totalVisits:
          typeof memberData.totalVisits === "number" &&
          !isNaN(memberData.totalVisits)
            ? memberData.totalVisits
            : state.profile.totalVisits || 0,
        age: memberData.birthDate
          ? calculateAge(memberData.birthDate)
          : state.profile.age || 0,
      },
    })),

  clearProfile: () =>
    set({
      profile: {
        name: "",
        gender: "",
        birthDate: "",
        weight: "",
        height: "",
        package: "",
        status: "",
        remainingDays: 0,
        totalVisits: 0,
      },
    }),
}));
