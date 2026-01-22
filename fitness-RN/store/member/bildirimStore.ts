import { create } from "zustand";
import {
  bildirimService,
  BildirimResponse,
} from "@/services/member/bildirimService";

interface BildirimState {
  bildirimler: BildirimResponse[];
  loading: boolean;
  error: string | null;
  unreadCount: number;

  // Actions
  loadBildirimler: () => Promise<void>;
  markAsRead: (bildirim_kullanici_id: number) => Promise<void>;
  getUnreadCount: () => Promise<void>;
  clearError: () => void;
}

export const useBildirimStore = create<BildirimState>((set, get) => ({
  bildirimler: [],
  loading: false,
  error: null,
  unreadCount: 0,

  loadBildirimler: async () => {
    set({ loading: true, error: null });
    try {
      const data = await bildirimService.getBildirimlerim();
      const unread = data.filter((b) => !b.okundu).length;
      set({ bildirimler: data, unreadCount: unread, loading: false });
    } catch (error) {
      set({
        error: "Bildirimler yüklenirken hata oluştu",
        loading: false,
      });
    }
  },

  markAsRead: async (bildirim_kullanici_id: number) => {
    try {
      await bildirimService.markAsRead(bildirim_kullanici_id);
      // Lokalde güncelle
      set((state) => ({
        bildirimler: state.bildirimler.map((b) =>
          b.bildirim_kullanici_id === bildirim_kullanici_id
            ? { ...b, okundu: true, okundugu_tarih: new Date().toISOString() }
            : b,
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (error) {
      set({ error: "Bildirim okundu işareti konurken hata oluştu" });
    }
  },

  getUnreadCount: async () => {
    try {
      const count = await bildirimService.getUnreadCount();
      set({ unreadCount: count });
    } catch (error) {
      console.error("Okunmamış bildirim sayısı getirilirken hata:", error);
    }
  },

  clearError: () => set({ error: null }),
}));
