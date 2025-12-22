import { apiClient } from "@/services/apiClient";

// Frontend format için Trainer interface
export interface Trainer {
  id: number;
  name: string;
  specialty: string;
  students: number;
  experience: string;
  status: string;
  gender?: "Erkek" | "Kadın";
  onLeave?: boolean;
  photo?: string;
  phone?: string;
  email?: string;
  birthDate?: string;
  specialties?: string[];
  hourlyRate?: string;
  certification?: string;
  capacity?: number;
  availability?: string[];
  bio?: string;
}

export interface TrainerResponse {
  Id?: number;
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon?: string;
  Cinsiyet?: number;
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
  Cinsiyet: number; // 0 = erkek, 1 = kadin
  DogumTarihi?: string; // ISO format: YYYY-MM-DD
  availability?: string[]; // Çalışma günleri
  AntrenorBilgi?: {
    SaatlikUcret?: number;
    Fotograf?: string;
    İzinDurumu: number; // 0 = izinli, 1 = calisiyor
    SalonId: number;
    DeneyimYili: number;
    SertifikaYolu?: string;
    AylikUyeKapasitesi: number;
    Uzmanliklar: string[];
  };
}

// Backend'den gelen trainer'ı frontend formatına dönüştür
export const mapTrainerResponseToFrontend = (
  trainer: TrainerResponse
): Trainer => {
  return {
    id: trainer.Id || 0,
    name: `${trainer.Ad} ${trainer.Soyad}`,
    specialty:
      trainer.AntrenorBilgi?.Uzmanliklar?.join(", ") || "Belirtilmemiş",
    students: trainer.AntrenorBilgi?.AylikUyeKapasitesi || 0,
    experience: trainer.AntrenorBilgi?.DeneyimYili?.toString() || "0",
    status: trainer.AntrenorBilgi?.İzinDurumu === 0 ? "İzinli" : "Aktif",
    onLeave: trainer.AntrenorBilgi?.İzinDurumu === 0,
    gender: trainer.Cinsiyet === 0 ? "Erkek" : "Kadın",
    photo: trainer.AntrenorBilgi?.Fotograf,
    phone: trainer.Telefon,
    email: trainer.Email,
    birthDate: trainer.DogumTarihi,
    specialties: trainer.AntrenorBilgi?.Uzmanliklar || [],
    hourlyRate: trainer.AntrenorBilgi?.SaatlikUcret?.toString() || "0",
    certification: trainer.AntrenorBilgi?.SertifikaYolu,
    capacity: trainer.AntrenorBilgi?.AylikUyeKapasitesi || 0,
  };
};

// Frontend'den gelen trainer'ı backend formatına dönüştür
export const mapTrainerFrontendToBackend = (
  trainerData: any
): TrainerRequest => {
  const nameParts = trainerData.name.split(" ");

  // Doğum tarihini ISO formatına çevir (DD.MM.YYYY -> YYYY-MM-DD)
  let formattedBirthDate: string | undefined = undefined;
  if (trainerData.birthDate) {
    const parts = trainerData.birthDate.split(".");
    if (parts.length === 3) {
      formattedBirthDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
    } else {
      formattedBirthDate = trainerData.birthDate;
    }
  }

  return {
    Ad: nameParts[0],
    Soyad: nameParts.slice(1).join(" "),
    Email: trainerData.email,
    Telefon: trainerData.phone,
    Cinsiyet: trainerData.gender === "Erkek" ? 0 : 1,
    DogumTarihi: formattedBirthDate,
    availability: trainerData.availability || [],
    AntrenorBilgi: {
      SaatlikUcret: parseFloat(trainerData.hourlyRate) || 0,
      Fotograf: trainerData.photo || null,
      İzinDurumu: trainerData.onLeave ? 0 : 1, // 0 = izinli, 1 = calisiyor
      SalonId: 1, // Default salon ID
      DeneyimYili: parseInt(trainerData.experience) || 0,
      SertifikaYolu: trainerData.certification || null,
      AylikUyeKapasitesi: trainerData.capacity || 0,
      Uzmanliklar: trainerData.specialties || [],
    },
  };
};

export const trainerService = {
  // Tüm antrenörleri getir
  async getAllTrainers(): Promise<TrainerResponse[]> {
    return await apiClient.get<TrainerResponse[]>("/admin/Antrenor");
  },

  // İzinli antrenörleri getir
  async getAvailableTrainers(): Promise<TrainerResponse[]> {
    return await apiClient.get<TrainerResponse[]>("/admin/Antrenor/izinli");
  },

  // Antrenör ekle
  async addTrainer(
    trainer: TrainerRequest
  ): Promise<{ kullanici_id: number; success: boolean }> {
    return await apiClient.post("/admin/Antrenor", trainer);
  },

  // Antrenör ID'ye göre getir
  async getTrainerById(id: number): Promise<TrainerResponse> {
    return await apiClient.get<TrainerResponse>(`/admin/Antrenor/${id}`);
  },

  // Antrenör güncelle
  async updateTrainer(
    id: number,
    trainer: TrainerRequest
  ): Promise<{ success: boolean; message: string }> {
    return await apiClient.put(`/admin/Antrenor/${id}`, trainer);
  },

  // Antrenör sil
  async deleteTrainer(
    id: number
  ): Promise<{ success: boolean; message: string }> {
    return await apiClient.delete(`/admin/Antrenor/${id}`);
  },

  // Antrenör tarafından yönetilen özel dersleri getir
  async getTrainerAppointments(trainerId: number): Promise<any[]> {
    return await apiClient.get<any[]>(
      `/admin/Randevular/antrenor/${trainerId}`
    );
  },

  // Antrenörün çalışma günlerini getir
  async getTrainerDays(
    trainerId: number,
    availability: string[]
  ): Promise<string[]> {
    const res = await apiClient.get<{
      antrenorId: number;
      gunler: string[];
    }>(`/admin/Antrenor/${trainerId}/CalismaGunleri`);

    return res.gunler;
  },

  async saveTrainerWorkingDays(trainerId: number, days: string[]) {
    return await apiClient.post("/admin/Antrenor/CalismaGunleriEkle", {
      AntrenorId: trainerId,
      Gunler: days,
    });
  },

  async updateTrainerWorkingDays(
    antrenorId: number,
    gunler: string[]
  ): Promise<void> {
    return await apiClient.put("/admin/Antrenor/CalismaGunleriGuncelle", {
      AntrenorId: antrenorId,
      Gunler: gunler,
    });
  },
};
