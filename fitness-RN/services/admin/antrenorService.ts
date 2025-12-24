import { apiClient } from "@/services/apiClient";

// Frontend format için Trainer interface
export interface Trainer {
  Soyad: any;
  Ad: any;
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
  Fotograf?: string; // Fotoğraf kullanıcı seviyesinde
  AntrenorBilgi?: {
    SaatlikUcret?: number;
    İzinDurumu: number;
    SalonId: number;
    DeneyimYili: number;
    SertifikaYolu?: string;
    AylikUyeKapasitesi: number;
    Uzmanliklar: string[];
    CalismaGunleri?: { Gun: string; Dolu: boolean }[]; // Çalışma günleri
  };
}

// Backend'den gelen trainer'ı frontend formatına dönüştür
export const mapTrainerResponseToFrontend = (
  trainer: TrainerResponse
): Trainer => {
  // Doğum tarihini DD.MM.YYYY formatına çevir
  let formattedBirthDate: string | undefined = undefined;
  if (trainer.DogumTarihi) {
    try {
      // ISO formatı (YYYY-MM-DD) veya DateTime string formatını parse et
      const date = new Date(trainer.DogumTarihi);
      if (!isNaN(date.getTime())) {
        const day = String(date.getUTCDate()).padStart(2, "0");
        const month = String(date.getUTCMonth() + 1).padStart(2, "0");
        const year = date.getUTCFullYear();
        formattedBirthDate = `${day}.${month}.${year}`;
      } else {
        // Eğer zaten DD.MM.YYYY formatındaysa olduğu gibi kullan
        formattedBirthDate = trainer.DogumTarihi;
      }
    } catch (error) {
      // Parse edilemezse olduğu gibi kullan
      formattedBirthDate = trainer.DogumTarihi;
    }
  }
  let availability: string[] = [];
  if (
    trainer.AntrenorBilgi?.CalismaGunleri &&
    Array.isArray(trainer.AntrenorBilgi.CalismaGunleri)
  ) {
    availability = trainer.AntrenorBilgi.CalismaGunleri.filter(
      (g) => g && g.Gun && g.Gun.trim() !== "" && !g.Dolu
    ).map((g) => g.Gun!.trim());
  }

  console.log("Mapping trainer:", {
    id: trainer.Id,
    rawAvailability: trainer.AntrenorBilgi?.CalismaGunleri,
    mappedAvailability: availability,
  });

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
    photo: trainer.Fotograf, // Fotoğraf kullanıcı seviyesinde
    phone: trainer.Telefon,
    email: trainer.Email,
    birthDate: formattedBirthDate,
    specialties: trainer.AntrenorBilgi?.Uzmanliklar || [],
    hourlyRate: trainer.AntrenorBilgi?.SaatlikUcret?.toString() || "0",
    certification: trainer.AntrenorBilgi?.SertifikaYolu,
    capacity: trainer.AntrenorBilgi?.AylikUyeKapasitesi || 0,
    availability: availability,
    Soyad: undefined,
    Ad: undefined,
  };
};

// Backend'e gönderilecek trainer formatı
export interface TrainerRequest {
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon?: string;
  Cinsiyet?: number;
  DogumTarihi?: string;
  availability?: string[];
  AntrenorBilgi: {
    SaatlikUcret?: number;
    Fotograf?: string | null;
    İzinDurumu: number;
    SalonId: number;
    DeneyimYili: number;
    SertifikaYolu?: string | null;
    AylikUyeKapasitesi: number;
    Uzmanliklar: string[];
  };
}

export const mapTrainerFrontendToBackend = (
  trainerData: any
): TrainerRequest => {
  const nameParts = trainerData.name.trim().split(" ");
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(" ");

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
    Ad: firstName,
    Soyad: lastName,
    Email: trainerData.email,
    Telefon: trainerData.phone,
    Cinsiyet: trainerData.gender === "Erkek" ? 0 : 1,
    DogumTarihi: formattedBirthDate,
    availability: trainerData.availability || [],
    AntrenorBilgi: {
      SaatlikUcret: parseFloat(trainerData.hourlyRate) || 0,
      Fotograf: trainerData.photo || null,
      İzinDurumu: trainerData.onLeave ? 0 : 1,
      SalonId: 1,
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

  // Antrenör ekle - FormData alır
  async addTrainer(formData: FormData): Promise<any> {
    return await apiClient.post("/admin/Antrenor", formData);
  },

  // A

  // Antrenör ID'ye göre getir
  async getTrainerById(id: number): Promise<TrainerResponse> {
    return await apiClient.get<TrainerResponse>(`/admin/Antrenor/${id}`);
  },

  // Antrenör güncelle
  async updateTrainer(id: number, formData: FormData): Promise<any> {
    return await apiClient.put(`/admin/Antrenor/${id}`, formData);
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

  // Antrenörün müsait günlerini getir
  async getTrainerDays(
    trainerId: number,
    excludeDays: string[] = []
  ): Promise<string[]> {
    try {
      console.log("getTrainerDays called with trainerId:", trainerId);
      const trainer = await this.getTrainerById(trainerId);
      console.log("Trainer data:", JSON.stringify(trainer, null, 2));
      console.log("CalismaGunleri:", trainer.AntrenorBilgi?.CalismaGunleri);

      if (
        !trainer.AntrenorBilgi?.CalismaGunleri ||
        trainer.AntrenorBilgi.CalismaGunleri.length === 0
      ) {
        console.log("No CalismaGunleri found");
        return [];
      }

      // Müsait günleri filtrele (Dolu = false olanlar ve Gun boş değilse)
      const availableDays = trainer.AntrenorBilgi.CalismaGunleri.filter((g) => {
        const isAvailable = !g.Dolu && g.Gun && g.Gun.trim() !== "";
        console.log(
          `Day: ${g.Gun}, Dolu: ${g.Dolu}, Available: ${isAvailable}`
        );
        return isAvailable;
      })
        .map((g) => g.Gun!)
        .filter(
          (day) => day && day.trim() !== "" && !excludeDays.includes(day)
        );

      console.log("Available days:", availableDays);
      return availableDays;
    } catch (error) {
      console.error("Error getting trainer days:", error);
      return [];
    }
  },
};
