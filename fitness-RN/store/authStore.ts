import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AuthUser {
  kullanici_id: string;
  Email: string;
  Ad: string;
  Soyad: string;
  rol: string;
  token: string;
}

interface AuthStore {
  user: AuthUser | null;
  token: string | null;
  role: string | null;
  isAuthenticated: boolean;
  isProfileComplete: boolean;
  loading: boolean;

  // Actions
  setUser: (user: AuthUser) => Promise<void>;
  setToken: (token: string) => Promise<void>;
  setRole: (role: string) => Promise<void>;
  setProfileComplete: (isComplete: boolean) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  clearAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  role: null,
  isAuthenticated: false,
  isProfileComplete: false,
  loading: false,

  setUser: async (user) => {
    await AsyncStorage.setItem("authUser", JSON.stringify(user));
    await AsyncStorage.setItem("authToken", user.token);
    await AsyncStorage.setItem("userRole", user.rol);
    await AsyncStorage.setItem("authUserEmail", user.Email);
    set({ user, token: user.token, role: user.rol, isAuthenticated: true });
  },

  setToken: async (token) => {
    await AsyncStorage.setItem("authToken", token);
    set({ token, isAuthenticated: true });
  },

  setRole: async (role) => {
    await AsyncStorage.setItem("userRole", role);
    set({ role });
  },

  setProfileComplete: async (isComplete) => {
    await AsyncStorage.setItem("isProfileComplete", JSON.stringify(isComplete));
    set({ isProfileComplete: isComplete });
  },

  logout: async () => {
    await AsyncStorage.removeItem("authToken");
    await AsyncStorage.removeItem("authUser");
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadStoredAuth: async () => {
    set({ loading: true });
    try {
      const [storedToken, storedUser, storedRole, storedProfileComplete] =
        await Promise.all([
          AsyncStorage.getItem("authToken"),
          AsyncStorage.getItem("authUser"),
          AsyncStorage.getItem("userRole"),
          AsyncStorage.getItem("isProfileComplete"),
        ]);

      if (storedToken && storedUser) {
        set({
          token: storedToken,
          user: JSON.parse(storedUser),
          role: storedRole,
          isProfileComplete: storedProfileComplete
            ? JSON.parse(storedProfileComplete)
            : false,
          isAuthenticated: true,
          loading: false,
        });
      } else {
        set({ loading: false });
      }
    } catch (error) {
      console.error("Error loading auth:", error);
      set({ loading: false });
    }
  },

  clearAuth: async () => {
    await AsyncStorage.removeItem("authToken");
    await AsyncStorage.removeItem("authUser");
    await AsyncStorage.removeItem("userRole");
    await AsyncStorage.removeItem("isProfileComplete");
    await AsyncStorage.removeItem("authUserEmail");
    set({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
      isProfileComplete: false,
    });
  },
}));
