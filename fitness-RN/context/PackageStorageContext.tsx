import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Package {
  id: number;
  name: string;
  duration: string;
  price: number;
  features: string[];
  isPopular: boolean;
}

interface PackageStorageContextType {
  packages: Package[];
  addPackage: (pkg: Omit<Package, "id">) => void;
  updatePackage: (id: number, packageData: Partial<Package>) => void;
  deletePackage: (id: number) => void;
  getPackageByName: (name: string) => Package | undefined;
}

const PackageStorageContext = createContext<
  PackageStorageContextType | undefined
>(undefined);

export const usePackageStorage = () => {
  const context = useContext(PackageStorageContext);
  if (!context) {
    throw new Error(
      "usePackageStorage must be used within a PackageStorageProvider"
    );
  }
  return context;
};

interface PackageStorageProviderProps {
  children: ReactNode;
}

export const PackageStorageProvider = ({
  children,
}: PackageStorageProviderProps) => {
  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      name: "Fit Premium",
      duration: "3 Ay",
      price: 899,
      features: [
        "Sınırsız Giriş",
        "Tüm Grup Dersleri",
        "Eğitmen Desteği",
        "Beslenme Danışmanlığı",
      ],
      isPopular: true,
    },
    {
      id: 2,
      name: "Standard",
      duration: "2 Ay",
      price: 599,
      features: ["Günlük 1 Giriş", "Seçili Dersler", "Sauna Kullanımı"],
      isPopular: false,
    },
    {
      id: 3,
      name: "Öğrenci",
      duration: "1 Ay",
      price: 399,
      features: [
        "Sınırsız Giriş",
        "Grup Dersleri (sınırlı %30 indirim)",
        "Havuz Kullanımı",
      ],
      isPopular: false,
    },
  ]);

  const addPackage = (pkg: Omit<Package, "id">) => {
    const newPackage: Package = {
      ...pkg,
      id: Math.max(...packages.map((p) => p.id), 0) + 1,
    };
    setPackages((prev) => [...prev, newPackage]);
  };

  const updatePackage = (id: number, packageData: Partial<Package>) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...packageData } : p))
    );
  };

  const deletePackage = (id: number) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
  };

  const getPackageByName = (name: string) => {
    return packages.find((p) => p.name === name);
  };

  return (
    <PackageStorageContext.Provider
      value={{
        packages,
        addPackage,
        updatePackage,
        deletePackage,
        getPackageByName,
      }}
    >
      {children}
    </PackageStorageContext.Provider>
  );
};
