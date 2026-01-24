import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// React Native için API base URL'i - Platform bazlı yapılandırma
const getApiBaseUrl = () => {
  if (!__DEV__) {
    return "http://localhost:5196/api"; // Production için
  }

  // Development ortamı için platform bazlı URL
  if (Platform.OS === "android") {
    return "http://10.0.2.2:5196/api"; // Android emulator için
  } else {
    return "http://localhost:5196/api"; // iOS simulator için
  }
};

const API_BASE_URL = getApiBaseUrl();

interface RequestOptions {
  headers?: Record<string, string>;
  requireAuth?: boolean;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async getHeaders(
    options?: RequestOptions,
  ): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...options?.headers,
    };

    // Auth token ekle (varsayılan olarak true)
    if (options?.requireAuth !== false) {
      const token = await AsyncStorage.getItem("authToken");
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    return headers;
  }
  // Yardımcı Fonksiyon: Verinin FormData olup olmadığını anla
  private isFormData(data: any): boolean {
    return (
      (data && typeof FormData !== "undefined" && data instanceof FormData) ||
      (data && data.constructor && data.constructor.name === "FormData")
    );
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    try {
      const headers = await this.getHeaders(options);
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`GET ${endpoint} error:`, error);
      throw error;
    }
  }

  async post<T>(
    endpoint: string,
    data?: any,
    options?: RequestOptions,
  ): Promise<T> {
    try {
      console.log(`🌐 POST Request: ${this.baseUrl}${endpoint}`);
      console.log("📦 Request Data:", data);

      const headers = await this.getHeaders(options);
      let body;

      // GÜNCELLEME: Daha sağlam FormData kontrolü
      if (this.isFormData(data)) {
        console.log(
          "Gönderilen veri FormData olarak algılandı. Content-Type siliniyor...",
        );
        body = data;
        delete headers["Content-Type"];
      } else {
        body = data !== undefined ? JSON.stringify(data) : undefined;
      }

      console.log("🔧 Request Headers:", headers);

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "POST",
        headers,
        body,
      });

      console.log(`📡 Response Status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Response Error:", errorText);
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }

      // Response boş olabilir
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const result = await response.json();
        console.log("✅ Response Data:", result);
        return result;
      }
      const result = await response.text();
      console.log("✅ Response Text:", result);
      return result as any;
    } catch (error) {
      console.error(`❌ POST ${endpoint} error:`, error);
      throw error;
    }
  }

  async put<T>(
    endpoint: string,
    data: any,
    options?: RequestOptions,
  ): Promise<T> {
    try {
      const headers = await this.getHeaders(options);
      let body;

      if (this.isFormData(data)) {
        console.log("PUT: Veri FormData. Header temizleniyor.");
        body = data;
        delete headers["Content-Type"];
      } else {
        body = data !== undefined ? JSON.stringify(data) : undefined;
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "PUT",
        headers,
        body,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }

      // JSON dönüş kontrolü
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await response.json();
      }
      return (await response.text()) as any;
    } catch (error) {
      console.error(`PUT ${endpoint} error:`, error);
      throw error;
    }
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    try {
      const headers = await this.getHeaders(options);
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "DELETE",
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      // Response boş olabilir
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await response.json();
      }
      return (await response.text()) as any;
    } catch (error) {
      console.error(`DELETE ${endpoint} error:`, error);
      throw error;
    }
  }

  async patch<T>(
    endpoint: string,
    data?: any,
    options?: RequestOptions,
  ): Promise<T> {
    try {
      const headers = await this.getHeaders(options);
      let body;

      if (this.isFormData(data)) {
        body = data;
        delete headers["Content-Type"];
      } else {
        body = data !== undefined ? JSON.stringify(data) : undefined;
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "PATCH",
        headers,
        body,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }

      // Response boş olabilir
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await response.json();
      }
      return (await response.text()) as any;
    } catch (error) {
      console.error(`PATCH ${endpoint} error:`, error);
      throw error;
    }
  }
}

// Singleton instance
export const apiClient = new ApiClient(API_BASE_URL);

// API base URL'i export et (bazı özel durumlar için)
export { API_BASE_URL };
