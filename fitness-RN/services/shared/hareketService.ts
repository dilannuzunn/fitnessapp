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
  Kategori: string;
  ZorlukSeviyesi: string;
  HareketMedia?: string;
}

export interface MovementResponse {
  HareketId: number;
  HareketAdi: string;
  Kategori: string;
  ZorlukSeviyesi: string;
  HareketMedia?: string;
}

export const movementService = {
  // Tüm hareketleri getir
  async getAllMovements(): Promise<MovementResponse[]> {
    return await apiClient.get<MovementResponse[]>("/admin/Hareket");
  },

  // ID'ye göre hareket getir
  async getMovementById(id: number): Promise<MovementResponse> {
    return await apiClient.get<MovementResponse>(`/admin/Hareket/${id}`);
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
    id: number,
    movementData: MovementRequest
  ): Promise<{ message: string }> {
    return await apiClient.put<{ message: string }>(
      `/admin/Hareket/${id}`,
      movementData
    );
  },

  // Hareketi sil
  async deleteMovement(id: number): Promise<{ message: string }> {
    return await apiClient.delete<{ message: string }>(`/admin/Hareket/${id}`);
  },
};

// Backend'den gelen Movement'ı frontend formatına dönüştür
export const mapMovementToFrontend = (item: MovementResponse): Movement => ({
  id: item.HareketId?.toString() || Math.random().toString(),
  name: item.HareketAdi || "",
  categories: item.Kategori ? [item.Kategori] : [],
  difficulty: item.ZorlukSeviyesi || "orta",
  description: item.HareketMedia || undefined,
});

// Frontend'den gelen Movement'ı backend formatına dönüştür
export const mapMovementToBackend = (movement: Movement): MovementRequest => ({
  HareketAdi: movement.name,
  Kategori: movement.categories[0] || "",
  ZorlukSeviyesi: movement.difficulty || "orta",
  HareketMedia: movement.description,
});
