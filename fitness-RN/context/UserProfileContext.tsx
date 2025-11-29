import React, { createContext, useContext, useState, ReactNode } from "react";

interface UserProfile {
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

interface UserProfileContextType {
  profile: UserProfile;
  updateProfile: (newProfile: Partial<UserProfile>) => void;
  setProfileFromMember: (memberData: any) => void;
  clearProfile: () => void;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(
  undefined
);

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error("useUserProfile must be used within a UserProfileProvider");
  }
  return context;
};

interface UserProfileProviderProps {
  children: ReactNode;
}

export const UserProfileProvider = ({ children }: UserProfileProviderProps) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: "Masi Ramezanzade",
    gender: "",
    birthDate: "",
    weight: "",
    height: "",
    package: "Fit Premium",
    status: "Aktif",
    remainingDays: 0,
    totalVisits: 0,
  });

  const calculateAge = (birthDate: string): number => {
    if (!birthDate) return 0;

    try {
      const [day, month, year] = birthDate.split("/").map(Number);

      // Sayısal değerleri kontrol et
      if (isNaN(day) || isNaN(month) || isNaN(year)) {
        console.warn("Invalid birthDate format:", birthDate);
        return 0;
      }

      const today = new Date();
      const birth = new Date(year, month - 1, day);

      // Geçersiz tarih kontrolü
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

      // Yaş değerinin mantıklı olduğunu kontrol et
      return age >= 0 && age <= 150 ? age : 0;
    } catch (error) {
      console.warn("Error calculating age:", error);
      return 0;
    }
  };

  const updateProfile = (newProfile: Partial<UserProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...newProfile };
      if (newProfile.birthDate) {
        updated.age = calculateAge(newProfile.birthDate);
      }
      return updated;
    });
  };

  const setProfileFromMember = (memberData: any) => {
    setProfile((prev) => ({
      ...prev,
      name: memberData.name || prev.name,
      phone: memberData.phone || prev.phone,
      email: memberData.email || prev.email,
      birthDate: memberData.birthDate || prev.birthDate,
      gender: memberData.gender || prev.gender,
      weight: memberData.weight || prev.weight,
      height: memberData.height || prev.height,
      package: memberData.package || prev.package,
      status: memberData.status || prev.status,
      remainingDays:
        typeof memberData.remainingDays === "number" &&
        !isNaN(memberData.remainingDays)
          ? memberData.remainingDays
          : prev.remainingDays || 0,
      totalVisits:
        typeof memberData.totalVisits === "number" &&
        !isNaN(memberData.totalVisits)
          ? memberData.totalVisits
          : prev.totalVisits || 0,
      age: memberData.birthDate
        ? calculateAge(memberData.birthDate)
        : prev.age || 0,
    }));
  };

  const clearProfile = () => {
    setProfile({
      name: "Anonymus User",
      gender: "",
      birthDate: "",
      weight: "",
      height: "",
      package: "Fit Premium",
      status: "Aktif",
      remainingDays: 0,
      totalVisits: 0,
    });
  };

  return (
    <UserProfileContext.Provider
      value={{ profile, updateProfile, setProfileFromMember, clearProfile }}
    >
      {children}
    </UserProfileContext.Provider>
  );
};
