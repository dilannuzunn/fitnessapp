// services/trainer/trainerProfileService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen profil response
export interface ApiTrainerProfile {
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon: string;
  Cinsiyet: string;
  DogumTarihi: string;
  Fotograf?: string;
  AntrenorBilgi?: {
    DeneyimYili: number;
    SaatlikUcret: number;
    AylikUyeKapasitesi: number;
    SertifikaYolu?: string;
    Uzmanliklar: string[];
    CalismaGunleri?: Array<{ Gun: string }>;
  };
}

// Frontend profil tipi
export interface TrainerProfile {
  name: string;
  email: string;
  phone: string;
  gender: string;
  birthDate: string;
  experience: string;
  experienceYears: string;
  hourlyRate: string;
  activeMembers: string;
  profileImage: string | null;
  specialties: string[];
  certificates: string;
  availability: string[];
}

export const trainerProfileService = {
  // Profil bilgilerini getir
  async getProfile(userId: string): Promise<TrainerProfile> {
    try {
      // userId'yi number'a çevir
      const numericUserId = parseInt(userId, 10);
      if (isNaN(numericUserId)) {
        throw new Error("Geçersiz kullanıcı ID");
      }

      console.log(`📍 Getting trainer profile for userId: ${numericUserId}`);

      const data = await apiClient.get<ApiTrainerProfile>(
        `/admin/antrenor/${numericUserId}`,
      );
      console.log("✅ Trainer profile loaded:", data);
      return mapApiProfileToFrontend(data);
    } catch (error: any) {
      console.error("❌ Get trainer profile error:", error);
      throw error;
    }
  },

  // Profil bilgilerini güncelle (trainer kendi profilini update etme)
  async updateProfile(userId: string, formData: FormData): Promise<any> {
    try {
      // userId'yi number'a çevir
      const numericUserId = parseInt(userId, 10);
      if (isNaN(numericUserId)) {
        throw new Error("Geçersiz kullanıcı ID");
      }

      console.log("📤 Trainer profile update request:");
      console.log("  userId:", numericUserId);
      console.log("  endpoint: /admin/antrenor/" + numericUserId);

      const result = await apiClient.put<any>(
        `/admin/antrenor/${numericUserId}`,
        formData,
      );
      console.log("✅ Profile updated:", result);
      return result;
    } catch (error: any) {
      console.error("❌ Update profile error:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    }
  },

  // Profil fotoğrafını yükle
  async uploadProfileImage(
    userId: string,
    imageUri: string,
  ): Promise<string | null> {
    try {
      // userId'yi number'a çevir
      const numericUserId = parseInt(userId, 10);
      if (isNaN(numericUserId)) {
        throw new Error("Geçersiz kullanıcı ID");
      }

      // Önce mevcut profil bilgilerini al
      const currentProfile = await this.getProfile(userId);

      const formData = new FormData();

      // Zorunlu alanları ekle (validation için)
      const [ad, soyad] = currentProfile.name.split(" ");
      formData.append("Ad", ad || "");
      formData.append("Soyad", soyad || "");
      formData.append("Email", currentProfile.email || "");
      formData.append("Telefon", currentProfile.phone || "");
      formData.append(
        "Cinsiyet",
        currentProfile.gender === "Erkek" ? "erkek" : "kadin",
      );
      formData.append("DogumTarihi", new Date().toISOString());

      // Fotoğrafı ekle
      const filename = imageUri.split("/").pop() || "profile.jpg";
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;

      formData.append("FotografYolu", {
        uri: imageUri,
        name: filename,
        type: type,
      } as any);

      const result = await apiClient.put<any>(
        `/admin/antrenor/${numericUserId}`,
        formData,
      );
      console.log("✅ Profile image uploaded:", result);
      return result.Fotograf || result.fotoUrl || null;
    } catch (error) {
      console.error("❌ Upload profile image error:", error);
      throw error;
    }
  },
};

// Backend → Frontend mapping
export const mapApiProfileToFrontend = (
  data: ApiTrainerProfile,
): TrainerProfile => {
  return {
    name: `${data.Ad} ${data.Soyad}`,
    email: data.Email,
    phone: data.Telefon,
    gender: data.Cinsiyet === "erkek" ? "Erkek" : "Kadın",
    birthDate: formatBackendDate(data.DogumTarihi),
    experience: `${data.AntrenorBilgi?.DeneyimYili || 0} yıl`,
    experienceYears: data.AntrenorBilgi?.DeneyimYili?.toString() || "0",
    hourlyRate: data.AntrenorBilgi?.SaatlikUcret?.toString() || "0",
    activeMembers: data.AntrenorBilgi?.AylikUyeKapasitesi?.toString() || "0",
    profileImage: data.Fotograf || null,
    specialties: data.AntrenorBilgi?.Uzmanliklar || [],
    certificates: data.AntrenorBilgi?.SertifikaYolu || "",
    availability: data.AntrenorBilgi?.CalismaGunleri?.map((cg) => cg.Gun) || [],
  };
};

// Tarih formatlama
const formatBackendDate = (isoDate: string): string => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  return `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1)
    .toString()
    .padStart(2, "0")}/${date.getFullYear()}`;
};
