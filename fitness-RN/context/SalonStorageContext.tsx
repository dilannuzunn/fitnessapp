import React, { createContext, useContext, useState, ReactNode } from "react";

export interface SalonInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  workingHours: {
    weekdays: string;
    weekend: string;
  };
  amenities: string[];
  description: string;
  socialMedia?: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
  };
}

interface SalonStorageContextType {
  salonInfo: SalonInfo;
  updateSalonInfo: (info: Partial<SalonInfo>) => void;
}

const SalonStorageContext = createContext<SalonStorageContextType | undefined>(
  undefined
);

export const useSalonStorage = () => {
  const context = useContext(SalonStorageContext);
  if (!context) {
    throw new Error(
      "useSalonStorage must be used within a SalonStorageProvider"
    );
  }
  return context;
};

interface SalonStorageProviderProps {
  children: ReactNode;
}

export const SalonStorageProvider = ({
  children,
}: SalonStorageProviderProps) => {
  const [salonInfo, setSalonInfo] = useState<SalonInfo>({
    name: "DIDPOOLFIT",
    address: "Cumhuriyet Mah. Dilara Sok. No:15, Ankara",
    phone: "+90 312 123 45 67",
    email: "info@didpoolfit.com",
    workingHours: {
      weekdays: "06:00 - 23:00 (Pazartesi - Cuma)",
      weekend: "08:00 - 22:00 (Cumartesi - Pazar)",
    },
    amenities: [
      "Modern Egzersiz Ekipmanları",
      "Yüzme Havuzu",
      "Sauna & Masaj",
      "Beslenme Danışmanlığı",
      "Grup Dersleri",
      "Kişisel Antrenörler",
      "Ücretsiz Wi-Fi",
      "Loker & Duş",
    ],
    description:
      "DIDPOOLFIT, 2015 yılından beri Ankara'da en iyi fitness ve wellness hizmetlerini sunmaktadır. Modern tesisleri ve deneyimli antrenörleriyle, tüm yaş ve seviyedeki üyelere hizmet vermektedir.",
    socialMedia: {
      instagram: "@didpoolfit",
      facebook: "DIDPOOLFIT",
      twitter: "@didpoolfit",
    },
  });

  const updateSalonInfo = (info: Partial<SalonInfo>) => {
    setSalonInfo((prev) => ({ ...prev, ...info }));
  };

  return (
    <SalonStorageContext.Provider value={{ salonInfo, updateSalonInfo }}>
      {children}
    </SalonStorageContext.Provider>
  );
};
