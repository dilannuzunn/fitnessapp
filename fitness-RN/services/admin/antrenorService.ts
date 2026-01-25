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
  leaveStartDate?: string; // ✅ İzin başlangıç tarihi (DD.MM.YYYY)
  leaveEndDate?: string; // ✅ İzin bitiş tarihi (DD.MM.YYYY)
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
  monthlyPrivateLessonHours?: number;
  offersPrivateLessons?: boolean;
  offersGroupLessons?: boolean;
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
  // ✅ İzin tarihleri
  AntrenorIzinler?: {
    BaslangicTarihi?: string; // YYYY-MM-DD
    BitisTarihi?: string; // YYYY-MM-DD
  };
}

const createTrainerFormData = (data: any, isUpdate: boolean) => {
  const formData = new FormData();
  formData.append("Ad", data.firstName);
  formData.append("Soyad", data.lastName);
  formData.append("Email", data.email);
  if (data.phone) formData.append("Telefon", data.phone);
  if (data.birthDate) formData.append("DogumTarihi", data.birthDate);
  // Cinsiyet (0: Erkek, 1: Kadın)
  const cinsiyetVal = data.gender === "Kadın" ? "1" : "0";
  formData.append("Cinsiyet", cinsiyetVal);
  const photoKey = isUpdate ? "FotografYolu" : "Fotograf";

  if (data.photo && typeof data.photo === "object") {
    // @ts-ignore
    formData.append(photoKey, data.photo);
  }
  if (isUpdate) {
    // === GÜNCELLEME (Update) - DÜZ YAPI (Flat Structure) ===
    // DTO: AntrenorProfilUpdateDto
    if (data.hourlyRate)
      formData.append("SaatlikUcret", data.hourlyRate.toString());
    if (data.experience)
      formData.append("DeneyimYili", data.experience.toString());

    // İzin Durumu (Enum: 0=İzinli, 1=Aktif)
    // Backend enum bekliyor olabilir, string gönderiyoruz ama controller bunu parse etmeli.
    // Garanti olsun diye sayı stringi gönderelim.
    formData.append("İzinDurumu", data.onLeave ? "0" : "1");

    // Aylık Üye Kapasitesi / Aylık Özel Ders Saati
    // Frontend'den gelen monthlyPrivateLessonHours veya capacity değerini kullan
    const capacity = data.monthlyPrivateLessonHours ?? data.capacity ?? 0;
    formData.append("AylikUyeKapasitesi", capacity.toString());

    // Sertifika PDF Dosyası
    if (data.certificationFile) {
      let pdfFile;

      if (typeof data.certificationFile === "string") {
        // URI string olarak gelirse, objeye çevir
        const filename =
          data.certificationFile.split("/").pop() || "sertifika.pdf";
        pdfFile = {
          uri: data.certificationFile,
          name: filename,
          type: "application/pdf",
        };
        console.log(
          "DEBUG: Sertifika PDF ekleniyor (string):",
          filename,
          data.certificationFile,
        );
      } else if (
        typeof data.certificationFile === "object" &&
        data.certificationFile.uri
      ) {
        // Zaten obje formatında gelirse, direkt kullan
        pdfFile = data.certificationFile;
        console.log(
          "DEBUG: Sertifika PDF ekleniyor (obje):",
          pdfFile.name,
          pdfFile.uri,
        );
      } else {
        console.log(
          "DEBUG: Sertifika PDF boş veya geçersiz format:",
          data.certificationFile,
        );
        pdfFile = null;
      }

      if (pdfFile) {
        // @ts-ignore
        formData.append("SertifikaYolu", pdfFile);
      }
    } else {
      console.log("DEBUG: Sertifika PDF boş");
    }

    // Uzmanlıklar (Liste) -> Controller: List<string> Uzmanlik
    if (data.specialties && Array.isArray(data.specialties)) {
      data.specialties.forEach((spec: string, index: number) => {
        // Indexli gönderim ASP.NET Core list binding için en güvenlisidir
        formData.append(`Uzmanlik[${index}]`, spec);
      });
    }

    // Çalışma Günleri -> Controller: List<string> CalismaGunleri
    if (data.availability && Array.isArray(data.availability)) {
      data.availability.forEach((day: string, index: number) => {
        formData.append(`CalismaGunleri[${index}]`, day);
      });
    }

    // ✅ İZİN VERİLERİ - Güncelleme için (Update)
    if (data.BaslangicTarihi && data.BitisTarihi) {
      formData.append("Izinler.BaslangicTarihi", data.BaslangicTarihi);
      formData.append("Izinler.BitisTarihi", data.BitisTarihi);
      console.log("DEBUG: İzin Verisi Gönderiliyor", {
        BaslangicTarihi: data.BaslangicTarihi,
        BitisTarihi: data.BitisTarihi,
      });
    } else if (data.onLeave) {
      // onLeave true ise ama tarih yoksa, bugünü başlangıç yap
      console.log("DEBUG: onLeave true ama tarihler eksik", data);
    }
  } else {
    // === EKLEME (Create) - İÇ İÇE YAPI (Nested Structure) ===
    // DTO: AntrenorCreateDto -> AntrenorBilgi objesi
    formData.append("AntrenorBilgi.SaatlikUcret", data.hourlyRate || "0");
    formData.append("AntrenorBilgi.DeneyimYili", data.experience || "0");
    formData.append("AntrenorBilgi.İzinDurumu", data.onLeave ? "0" : "1");
    formData.append("AntrenorBilgi.SalonId", "1"); // Varsayılan Salon ID
    formData.append(
      "AntrenorBilgi.AylikUyeKapasitesi",
      data.capacity?.toString() || "0",
    );

    // Sertifika PDF Dosyası
    if (data.certificationFile && typeof data.certificationFile === "string") {
      // URI'den file object'i oluştur
      const filename =
        data.certificationFile.split("/").pop() || "sertifika.pdf";
      const pdfFile = {
        uri: data.certificationFile,
        name: filename,
        type: "application/pdf",
      };
      console.log(
        "DEBUG (CREATE): Sertifika PDF ekleniyor:",
        filename,
        data.certificationFile,
      );
      // @ts-ignore
      formData.append("AntrenorBilgi.SertifikaYolu", pdfFile);
    } else {
      console.log(
        "DEBUG (CREATE): Sertifika PDF boş veya geçersiz:",
        data.certificationFile,
      );
    }

    // Uzmanlıklar -> AntrenorBilgi.Uzmanliklar
    if (data.specialties && Array.isArray(data.specialties)) {
      data.specialties.forEach((spec: string, index: number) => {
        formData.append(`AntrenorBilgi.Uzmanliklar[${index}]`, spec);
      });
    }

    // Çalışma Günleri -> AntrenorBilgi.CalismaGunleri (Dto'da List<string> ise)
    // Controller koduna baktım: "foreach (var gunAdi in dto.AntrenorBilgi.CalismaGunleri)"
    // Demek ki Create DTO içinde bu da string listesi.
    if (data.availability && Array.isArray(data.availability)) {
      data.availability.forEach((day: string, index: number) => {
        formData.append(`AntrenorBilgi.CalismaGunleri[${index}]`, day);
      });
    }

    // ✅ İZİN VERİLERİ - Create için de ekleyelim
    if (data.BaslangicTarihi && data.BitisTarihi) {
      formData.append("Izinler.BaslangicTarihi", data.BaslangicTarihi);
      formData.append("Izinler.BitisTarihi", data.BitisTarihi);
      console.log("DEBUG (CREATE): İzin Verisi Gönderiliyor", {
        BaslangicTarihi: data.BaslangicTarihi,
        BitisTarihi: data.BitisTarihi,
      });
    }
  }

  return formData;
};

// Backend'den gelen trainer'ı frontend formatına dönüştür
export const mapTrainerResponseToFrontend = (
  trainer: TrainerResponse,
): Trainer => {
  // ✅ Doğum tarihini DD.MM.YYYY formatına çevir (UTC timezone-aware parsing)
  let formattedBirthDate: string | undefined = undefined;
  if (trainer.DogumTarihi) {
    try {
      // Backend'den gelen tarih UTC format (YYYY-MM-DD veya YYYY-MM-DDTHH:MM:SS.fffZ)
      const dateString = trainer.DogumTarihi.split("T")[0]; // Sadece tarih kısmını al
      const parts = dateString.split("-");

      if (parts.length === 3) {
        // ✅ ÖNEMLI: UTC string'den parse et, local timezone offset'i ekleme!
        const year = parseInt(parts[0]);
        const month = parseInt(parts[1]);
        const day = parseInt(parts[2]);

        // Tarih-only format: Timezone farkı yapmadan sadece değerleri kullan
        formattedBirthDate = `${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.${year}`;

        console.log("✅ Doğum tarihi parse:", {
          raw: trainer.DogumTarihi,
          dateString,
          parts,
          formatted: formattedBirthDate,
        });
      } else {
        // Eğer zaten DD.MM.YYYY formatındaysa olduğu gibi kullan
        formattedBirthDate = trainer.DogumTarihi;
      }
    } catch (error) {
      console.error(
        "❌ Doğum tarihi parse hatası:",
        error,
        trainer.DogumTarihi,
      );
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
      (g) => g && g.Gun && g.Gun.trim() !== "" && !g.Dolu,
    ).map((g) => g.Gun!.trim());
  }

  // ✅ İzin tarihlerini mapping et (YYYY-MM-DD -> DD.MM.YYYY)
  let leaveStartDate: string | undefined = undefined;
  let leaveEndDate: string | undefined = undefined;

  if (trainer.AntrenorIzinler?.BaslangicTarihi) {
    const startParts = trainer.AntrenorIzinler.BaslangicTarihi.split("-");
    if (startParts.length === 3) {
      leaveStartDate = `${startParts[2]}.${startParts[1]}.${startParts[0]}`;
    }
  }

  if (trainer.AntrenorIzinler?.BitisTarihi) {
    const endParts = trainer.AntrenorIzinler.BitisTarihi.split("-");
    if (endParts.length === 3) {
      leaveEndDate = `${endParts[2]}.${endParts[1]}.${endParts[0]}`;
    }
  }

  console.log("Mapping trainer:", {
    id: trainer.Id,
    rawAvailability: trainer.AntrenorBilgi?.CalismaGunleri,
    mappedAvailability: availability,
    leaveStartDate,
    leaveEndDate,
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
    leaveStartDate,
    leaveEndDate,
    gender: trainer.Cinsiyet === 0 ? "Erkek" : "Kadın",
    photo: trainer.Fotograf, // Fotoğraf kullanıcı seviyesinde
    phone: trainer.Telefon,
    email: trainer.Email,
    birthDate: formattedBirthDate,
    specialties: trainer.AntrenorBilgi?.Uzmanliklar || [],
    hourlyRate: trainer.AntrenorBilgi?.SaatlikUcret?.toString() || "0",
    certification: trainer.AntrenorBilgi?.SertifikaYolu,
    capacity: trainer.AntrenorBilgi?.AylikUyeKapasitesi || 0,
    monthlyPrivateLessonHours: trainer.AntrenorBilgi?.AylikUyeKapasitesi || 0,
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
  trainerData: any,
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
    return await apiClient.get<TrainerResponse[]>("/admin/antrenor");
  },

  // İzinli antrenörleri getir
  async getAvailableTrainers(): Promise<TrainerResponse[]> {
    return await apiClient.get<TrainerResponse[]>("/admin/antrenor/izinli");
  },

  // Antrenör ekle - FormData alır
  async addTrainer(data: any): Promise<any> {
    console.log("Service: Adding Trainer Data:", data);
    // Create modu için (isUpdate = false)
    const formData = createTrainerFormData(data, false);
    return await apiClient.post("/admin/antrenor/CreateAntrenor", formData);
    // Not: Controller'daki endpoint adın "CreateAntrenor" olarak görünüyor, dikkat et.
  },

  // A

  // Antrenör ID'ye göre getir
  async getTrainerById(id: number): Promise<TrainerResponse> {
    return await apiClient.get<TrainerResponse>(`/admin/antrenor/${id}`);
  },

  // Antrenör güncelle
  async updateTrainer(id: number, data: any): Promise<any> {
    console.log("Service: Updating Trainer ID:", id, data);
    // Update modu için (isUpdate = true)
    const formData = createTrainerFormData(data, true);
    return await apiClient.put(`/admin/antrenor/${id}`, formData);
  },

  // Antrenör sil
  async deleteTrainer(id: number): Promise<any> {
    return await apiClient.delete(`/admin/antrenor/${id}`);
  },

  // Antrenör tarafından yönetilen özel dersleri getir
  async getTrainerAppointments(trainerId: number): Promise<any[]> {
    return await apiClient.get<any[]>(
      `/admin/Randevular/antrenor/${trainerId}`,
    );
  },

  // Antrenörün müsait günlerini getir
  async getTrainerDays(
    trainerId: number,
    excludeDays: string[] = [],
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
          `Day: ${g.Gun}, Dolu: ${g.Dolu}, Available: ${isAvailable}`,
        );
        return isAvailable;
      })
        .map((g) => g.Gun!)
        .filter(
          (day) => day && day.trim() !== "" && !excludeDays.includes(day),
        );

      console.log("Available days:", availableDays);
      return availableDays;
    } catch (error) {
      console.error("Error getting trainer days:", error);
      return [];
    }
  },
};
