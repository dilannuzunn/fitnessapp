import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Member {
  id: number;
  name: string;
  phone: string;
  email?: string;
  package: string;
  birthDate?: string;
  gender?: string;
  emergencyContact?: string;
  notes?: string;
  status?: string;
  remainingDays?: number;
  totalVisits?: number;
  weight?: string;
  height?: string;
}

interface MemberStorageContextType {
  members: Member[];
  addMember: (member: Omit<Member, "id">) => void;
  updateMember: (id: number, memberData: Partial<Member>) => void;
  deleteMember: (id: number) => void;
  getMemberByPhone: (phone: string) => Member | undefined;
  getMemberByEmail: (email: string) => Member | undefined;
}

const MemberStorageContext = createContext<
  MemberStorageContextType | undefined
>(undefined);

export const useMemberStorage = () => {
  const context = useContext(MemberStorageContext);
  if (!context) {
    throw new Error(
      "useMemberStorage must be used within a MemberStorageProvider"
    );
  }
  return context;
};

interface MemberStorageProviderProps {
  children: ReactNode;
}

export const MemberStorageProvider = ({
  children,
}: MemberStorageProviderProps) => {
  const [members, setMembers] = useState<Member[]>([
    // Başlangıç verileri (mevcut üyeler)
    {
      id: 1,
      name: "Dilara Kahraman",
      phone: "0507 302 16 01",
      package: "Fit Premium",
      status: "Aktif",
      remainingDays: 92,
      totalVisits: 156,
      email: "dilarakahramnn@gmail.com",
      birthDate: "19/08/1999",
      gender: "Kadın",
      weight: "65",
      height: "173",
    },
    {
      id: 2,
      name: "Mehmet Kaya",
      phone: "0532 111 22 33",
      package: "Standard",
      status: "Aktif",
      remainingDays: 47,
      totalVisits: 102,
    },
  ]);

  const addMember = (memberData: Omit<Member, "id">) => {
    const newMember: Member = {
      ...memberData,
      id: Math.max(...members.map((m) => m.id), 0) + 1,
      status: "Aktif",
      remainingDays: 30,
      totalVisits: 0,
    };
    setMembers((prev) => [...prev, newMember]);
  };

  const updateMember = (id: number, memberData: Partial<Member>) => {
    setMembers((prev) =>
      prev.map((member) =>
        member.id === id ? { ...member, ...memberData } : member
      )
    );
  };

  const deleteMember = (id: number) => {
    setMembers((prev) => prev.filter((member) => member.id !== id));
  };

  const getMemberByPhone = (phone: string): Member | undefined => {
    // Telefon numarasını normalize et (boşlukları kaldır)
    const normalizedPhone = phone.replace(/\s/g, "");
    return members.find(
      (member) => member.phone.replace(/\s/g, "") === normalizedPhone
    );
  };

  const getMemberByEmail = (email: string): Member | undefined => {
    // Email'i küçük harfe dönüştür ve ara
    const normalizedEmail = email.toLowerCase().trim();
    return members.find(
      (member) => member.email?.toLowerCase() === normalizedEmail
    );
  };

  return (
    <MemberStorageContext.Provider
      value={{
        members,
        addMember,
        updateMember,
        deleteMember,
        getMemberByPhone,
        getMemberByEmail,
      }}
    >
      {children}
    </MemberStorageContext.Provider>
  );
};
