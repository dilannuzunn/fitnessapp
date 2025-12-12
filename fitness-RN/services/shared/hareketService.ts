// services/shared/movementService.ts
const API_BASE_URL = "http://localhost:5196/api";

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
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Hareket`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Get movements error:", error);
      throw error;
    }
  },

  // ID'ye göre hareket getir
  async getMovementById(id: number): Promise<MovementResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Hareket/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Get movement by id error:", error);
      throw error;
    }
  },

  // Yeni hareket oluştur
  async createMovement(
    movementData: MovementRequest
  ): Promise<{ message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Hareket`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(movementData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Create movement error:", error);
      throw error;
    }
  },

  // Hareketi güncelle
  async updateMovement(
    id: number,
    movementData: MovementRequest
  ): Promise<{ message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Hareket/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(movementData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Update movement error:", error);
      throw error;
    }
  },

  // Hareketi sil
  async deleteMovement(id: number): Promise<{ message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Hareket/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Delete movement error:", error);
      throw error;
    }
  },
};
