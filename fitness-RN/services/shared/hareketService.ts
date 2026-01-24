// services/shared/movementService.ts
import { apiClient } from "@/services/apiClient";

// Frontend format için Movement interface
export interface Movement {
  id: string;
  name: string;
  categories: string[];
  difficulty?: string; // kolay, orta, zor
  description?: string;
  sets?: number;
  reps?: number;
}

export interface MovementRequest {
  HareketAdi: string;
  KategoriAdlari: string[];
  ZorlukSeviyesi: string;
  HareketMedia?: string;
}

export interface MovementResponse {
  HareketId: number;
  HareketAdi: string;
  KategoriAdlari: string[];
  ZorlukSeviyesi: string;
  HareketMedia?: string;
}

export const movementService = {
  // Tüm hareketleri getir
  async getAllMovements(): Promise<MovementResponse[]> {
    try {
      console.log("📡 GET /admin/hareket çağrılıyor...");
      const data = await apiClient.get<MovementResponse[]>("/admin/hareket");
      console.log("✅ Hareketler alındı:", data.length, "tane");
      return data;
    } catch (error) {
      console.error("❌ Hareketler GET hatası:", error);
      throw error;
    }
  },

  // ID'ye göre hareket getir
  async getMovementById(id: number | string): Promise<MovementResponse> {
    const numericId = typeof id === "string" ? parseInt(id) : id;
    console.log("📡 GET hareket id:", numericId);
    return await apiClient.get<MovementResponse>(`/admin/hareket/${numericId}`);
  },

  // Yeni hareket oluştur
  async createMovement(
    movementData: MovementRequest,
  ): Promise<{ message: string }> {
    try {
      console.log("📡 POST /admin/hareket:", movementData);
      const response = await apiClient.post<{ message: string }>(
        "/admin/hareket",
        movementData,
      );
      console.log("✅ Hareket oluşturuldu");
      return response;
    } catch (error) {
      console.error("❌ Hareket POST hatası:", error);
      throw error;
    }
  },

  // Hareketi güncelle
  async updateMovement(
    id: number | string,
    movementData: MovementRequest,
  ): Promise<{ message: string }> {
    const numericId = typeof id === "string" ? parseInt(id) : id;
    try {
      console.log("📡 PUT /admin/hareket/", numericId, ":", movementData);
      const response = await apiClient.put<{ message: string }>(
        `/admin/hareket/${numericId}`,
        movementData,
      );
      console.log("✅ Hareket güncellendi");
      return response;
    } catch (error) {
      console.error("❌ Hareket PUT hatası:", error);
      throw error;
    }
  },

  // Hareketi sil
  async deleteMovement(id: number | string): Promise<{ message: string }> {
    const numericId = typeof id === "string" ? parseInt(id) : id;
    try {
      console.log("📡 DELETE /admin/hareket/", numericId);
      const response = await apiClient.delete<{ message: string }>(
        `/admin/hareket/${numericId}`,
      );
      console.log("✅ Hareket silindi");
      return response;
    } catch (error) {
      console.error("❌ Hareket DELETE hatası:", error);
      throw error;
    }
  },
};

// Backend'den gelen Movement'ı frontend formatına dönüştür
export const mapMovementToFrontend = (item: MovementResponse): Movement => ({
  id: item.HareketId?.toString() || Math.random().toString(),
  name: item.HareketAdi || "",
  categories: item.KategoriAdlari || [],
  difficulty: item.ZorlukSeviyesi || "orta",
  description: item.HareketMedia || undefined,
});

const difficultyMap: Record<string, string> = {
  kolay: "kolay",
  orta: "orta",
  zor: "zor",
};
// Frontend'den gelen Movement'ı backend formatına dönüştür
export const mapMovementToBackend = (movement: Movement): MovementRequest => ({
  HareketAdi: movement.name,
  KategoriAdlari: movement.categories || [],
  ZorlukSeviyesi: difficultyMap[movement.difficulty ?? "orta"] ?? "orta",
  HareketMedia: movement.description,
});
