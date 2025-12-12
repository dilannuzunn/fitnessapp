const API_BASE_URL = "http://localhost:5196/api";

export interface TrainerResponse {
  Id: number;
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon?: string;
  Cinsiyet: number;
  DogumTarihi?: string;
  AntrenorBilgi?: {
    SaatlikUcret?: number;
    Fotograf?: string;
    İzinDurumu: number;
    SalonId: number;
    DeneyimYili: number;
    SertifikaYolu?: string;
    AylikUyeKapasitesi: number;
    Uzmanliklar: string[];
  };
}

export interface TrainerRequest {
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon?: string;
  Cinsiyet: number;
  DogumTarihi?: string;
  AntrenorBilgi?: {
    SaatlikUcret?: number;
    Fotograf?: string;
    İzinDurumu: number;
    SalonId: number;
    DeneyimYili: number;
    SertifikaYolu?: string;
    AylikUyeKapasitesi: number;
    Uzmanliklar: string[];
  };
}

export const trainerService = {
  // Tüm antrenörleri getir
  async getAllTrainers(): Promise<TrainerResponse[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Antrenor/antrenorlerlistesi`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching trainers:", error);
      throw error;
    }
  },

  // İzinli antrenörleri getir
  async getAvailableTrainers(): Promise<TrainerResponse[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Antrenor/izinli`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching available trainers:", error);
      throw error;
    }
  },

  // Antrenör ekle
  async addTrainer(
    trainer: TrainerRequest
  ): Promise<{ kullanici_id: number; success: boolean }> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Antrenor`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(trainer),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error adding trainer:", error);
      throw error;
    }
  },

  // Antrenör ID'ye göre getir
  async getTrainerById(id: number): Promise<TrainerResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Antrenor/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching trainer:", error);
      throw error;
    }
  },

  // Antrenör güncelle
  async updateTrainer(
    id: number,
    trainer: TrainerRequest
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Antrenor/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(trainer),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error updating trainer:", error);
      throw error;
    }
  },

  // Antrenör sil
  async deleteTrainer(id: number): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Antrenor/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error deleting trainer:", error);
      throw error;
    }
  },

  // Antrenör tarafından yönetilen özel dersleri getir
  async getTrainerAppointments(trainerId: number): Promise<any[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/Randevular/antrenor/${trainerId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching trainer appointments:", error);
      throw error;
    }
  },
};
