import { create } from "zustand";
import {
  memberService,
  type MemberResponse,
} from "@/services/admin/uyeService";

interface MemberStore {
  members: MemberResponse[];
  loading: boolean;
  error: string | null;

  // Actions
  loadMembers: () => Promise<void>;
  addMember: (memberData: any) => Promise<void>;
  updateMember: (id: number, memberData: any) => Promise<void>;
  deleteMember: (id: number) => Promise<void>;
  getMemberById: (id: number) => MemberResponse | undefined;
  clearError: () => void;
  updateMemberLocally: (updatedMember: any) => void;
}

export const useMemberStore = create<MemberStore>((set, get) => ({
  members: [],
  loading: false,
  error: null,

  loadMembers: async () => {
    set({ loading: true, error: null });
    try {
      const data = await memberService.getAllMembers();
      set({ members: data, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addMember: async (memberData) => {
    set({ loading: true, error: null });
    try {
      await memberService.addMember(memberData);
      // Listeyi yeniden yükle
      await get().loadMembers();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateMember: async (id, memberData) => {
    set({ loading: true, error: null });
    try {
      await memberService.updateMember(id, memberData);
      // Listeyi yeniden yükle
      await get().loadMembers();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteMember: async (id) => {
    set({ loading: true, error: null });
    try {
      await memberService.deleteMember(id);
      set((state) => ({
        members: state.members.filter(
          (m) => `${m.Ad} ${m.Soyad}` !== id.toString(),
        ),
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  getMemberById: (id) => {
    return get().members.find((m) => `${m.Ad} ${m.Soyad}` === id.toString());
  },

  clearError: () => set({ error: null }),
  updateMemberLocally: (updatedMember) => {
    set((state) => ({
      members: state.members.map((m) =>
        // ID eşleşiyorsa güncelle (uppercase Id ile karşılaştır)
        m.Id === updatedMember.Id ||
        m.Id === updatedMember.id ||
        m.Telefon === updatedMember.Telefon
          ? { ...m, ...updatedMember }
          : m,
      ),
    }));
  },
}));
