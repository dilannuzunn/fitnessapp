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
}

interface UserProfileContextType {
  profile: UserProfile;
  updateProfile: (newProfile: Partial<UserProfile>) => void;
  setProfileFromMember: (memberData: any) => void;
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
  });

  const calculateAge = (birthDate: string): number => {
    if (!birthDate) return 0;

    const [day, month, year] = birthDate.split("/").map(Number);
    const today = new Date();
    const birth = new Date(year, month - 1, day);

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age;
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
      age: memberData.birthDate ? calculateAge(memberData.birthDate) : prev.age,
    }));
  };

  return (
    <UserProfileContext.Provider
      value={{ profile, updateProfile, setProfileFromMember }}
    >
      {children}
    </UserProfileContext.Provider>
  );
};
