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
    return await apiClient.get<MovementResponse[]>("/admin/Hareket");
  },

  // ID'ye göre hareket getir
  async getMovementById(id: number | string): Promise<MovementResponse> {
    const numericId = typeof id === "string" ? parseInt(id) : id;
    console.log("GET hareket id:", numericId, `/admin/Hareket/${numericId}`);
    return await apiClient.get<MovementResponse>(`/admin/Hareket/${numericId}`);
  },

  // Yeni hareket oluştur
  async createMovement(
    movementData: MovementRequest
  ): Promise<{ message: string }> {
    return await apiClient.post<{ message: string }>(
      "/admin/Hareket",
      movementData
    );
  },

  // Hareketi güncelle
  async updateMovement(
    id: number | string,
    movementData: MovementRequest
  ): Promise<{ message: string }> {
    const numericId = typeof id === "string" ? parseInt(id) : id;
    console.log("PUT hareket id:", numericId, `/admin/Hareket/${numericId}`);
    return await apiClient.put<{ message: string }>(
      `/admin/Hareket/${numericId}`,
      movementData
    );
  },

  // Hareketi sil
  async deleteMovement(id: number | string): Promise<{ message: string }> {
    const numericId = typeof id === "string" ? parseInt(id) : id;
    console.log("DELETE hareket id:", numericId, `/admin/Hareket/${numericId}`);
    return await apiClient.delete<{ message: string }>(
      `/admin/Hareket/${numericId}`
    );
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
  kolay: "Kolay",
  orta: "Orta",
  zor: "Zor",
};
// Frontend'den gelen Movement'ı backend formatına dönüştür
export const mapMovementToBackend = (movement: Movement): MovementRequest => ({
  HareketAdi: movement.name,
  KategoriAdlari: movement.categories || [],
  ZorlukSeviyesi: difficultyMap[movement.difficulty ?? "orta"],
  HareketMedia: movement.description,
});
