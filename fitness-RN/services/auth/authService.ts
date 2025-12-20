// services/auth/authService.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiClient } from "@/services/apiClient";

interface LoginResponse {
  success: boolean;
  message: string;
  userExists?: boolean;
}

interface VerifyResponse {
  success: boolean;
  message: string;
  user?: {
    id: number;
    email: string;
    ad: string;
    soyad: string;
    rol: string;
    token: string;
  };
}

export const authService = {
  async sendCode(email: string): Promise<LoginResponse> {
    try {
      const data = await apiClient.post<LoginResponse>(
        "/DogrulamaKodlari/kod-gonder",
        { email },
        { requireAuth: false }
      );

      return {
        success: true,
        message: data.message || "Kod gönderildi",
      };
    } catch (error) {
      console.error("Send code error:", error);
      return {
        success: false,
        message: "Bağlantı hatası. Lütfen tekrar deneyin.",
      };
    }
  },

  async verifyCode(email: string, code: string): Promise<VerifyResponse> {
    try {
      const data = await apiClient.post<VerifyResponse>(
        "/DogrulamaKodlari/kod-dogrula",
        {
          Email: email,
          Code: code,
        },
        { requireAuth: false }
      );

      // Login başarılı - token'ı AsyncStorage'a kaydet
      if (data.success && data.user?.token) {
        await AsyncStorage.setItem("authToken", data.user.token);
      }

      return data;
    } catch (error) {
      console.error("Verify code error:", error);
      return {
        success: false,
        message: "Bağlantı hatası. Lütfen tekrar deneyin.",
      };
    }
  },

  async logout(): Promise<void> {
    // Logout - token'ı temizle
    await AsyncStorage.removeItem("authToken");
  },
};
