// services/auth/authService.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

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

// Backend URL'ini güncelle - iOS simulator için localhost, Android için 10.0.2.2
const API_BASE_URL = "http://localhost:5196/api";

export const authService = {
  async sendCode(email: string): Promise<LoginResponse> {
    try {
      console.log(
        "Sending request to:",
        `${API_BASE_URL}/DogrulamaKodlari/kod-gonder`
      );
      const response = await fetch(
        `${API_BASE_URL}/DogrulamaKodlari/kod-gonder`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);

      // Backend'ten dönen response'ı uygun formata çevir
      return {
        success: response.ok,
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
      const response = await fetch(
        `${API_BASE_URL}/DogrulamaKodlari/kod-dogrula`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            Email: email,
            Code: code,
          }),
        }
      );

      const data = await response.json();
      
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
