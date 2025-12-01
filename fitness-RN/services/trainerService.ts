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
      const response = await fetch(`${API_BASE_URL}/Antrenor`, {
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
      const response = await fetch(`${API_BASE_URL}/Antrenor/izinli`, {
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
      const response = await fetch(`${API_BASE_URL}/Antrenor`, {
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

  // Antrenör güncelle
  async updateTrainer(id: number, trainer: TrainerRequest): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/Antrenor/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(trainer),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error updating trainer:", error);
      throw error;
    }
  },

  // Antrenör sil
  async deleteTrainer(id: number): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/Antrenor/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error deleting trainer:", error);
      throw error;
    }
  },
};

// Backend verisini frontend formatına çevir
export function mapTrainerToFrontend(trainer: TrainerResponse) {
  console.log("Backend trainer data:", JSON.stringify(trainer, null, 2));
  console.log("Uzmanliklar:", trainer.AntrenorBilgi?.Uzmanliklar);
  console.log("İzin Durumu enum değeri:", trainer.AntrenorBilgi?.İzinDurumu);

  const uzmanliklar = trainer.AntrenorBilgi?.Uzmanliklar || [];
  const specialtyText =
    uzmanliklar.length > 0 ? uzmanliklar.join(", ") : "Uzmanlık belirtilmemiş";

  // İzin durumu kontrolü - backend'den gelen enum değerine göre
  const isOnLeave = trainer.AntrenorBilgi?.İzinDurumu === 0; // 0 = izinli, 1 = müsait olabilir
  console.log("İzin durumu hesaplanan:", isOnLeave);

  return {
    id: trainer.Id,
    name: `${trainer.Ad} ${trainer.Soyad}`,
    email: trainer.Email,
    phone: trainer.Telefon || "",
    specialty: specialtyText,
    experience: `${trainer.AntrenorBilgi?.DeneyimYili || 0} yıl`,
    hourlyRate: `${trainer.AntrenorBilgi?.SaatlikUcret || 0} TL`,
    capacity: trainer.AntrenorBilgi?.AylikUyeKapasitesi || 0,
    students: 0, // Bu backend'den gelmiyor, varsayılan değer
    status: isOnLeave ? "İzinli" : "Müsait",
    onLeave: isOnLeave,
    photo: trainer.AntrenorBilgi?.Fotograf || "",
    gender: trainer.Cinsiyet === 1 ? "Kadın" : ("Erkek" as "Erkek" | "Kadın"),
    certification: trainer.AntrenorBilgi?.SertifikaYolu || "",
    availability: [], // Bu da backend'den gelmiyor
    bio: "",
    birthDate: trainer.DogumTarihi || "",
    offersPrivateLessons: true,
    offersGroupLessons: true,
    monthlyPrivateLessonHours: 0,
  };
}

// Frontend verisini backend formatına çevir
export function mapTrainerToBackend(trainer: any): TrainerRequest {
  const names = trainer.name.split(" ");
  return {
    Ad: names[0] || trainer.name,
    Soyad: names.slice(1).join(" ") || "",
    Email: trainer.email,
    Telefon: trainer.phone,
    Cinsiyet: trainer.gender || 0,
    DogumTarihi: trainer.birthDate,
    AntrenorBilgi: {
      SaatlikUcret: trainer.hourlyRate,
      Fotograf: trainer.photo,
      İzinDurumu: trainer.onLeave ? 1 : 0,
      SalonId: trainer.salonId || 1,
      DeneyimYili: trainer.experience,
      AylikUyeKapasitesi: trainer.capacity,
      Uzmanliklar: trainer.specialty ? trainer.specialty.split(", ") : [],
    },
  };
}
