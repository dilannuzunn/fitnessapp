// services/member/memberProfileService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen kullanıcı profil response (/api/kullanici/profil)
interface KullaniciProfilResponse {
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon: string;
  Cinsiyet: string;
  DogumTarihi?: string;
  Yas: number;
  Boy?: number;
  Kilo?: number;
  PaketAdi?: string;
  BitişTarihi?: string;
  KalanGun: number;
}

// Frontend profil formatı
export interface MemberProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  package: string;
  packageDetails: string;
  remainingDays: number;
  totalVisits: number;
  birthDate?: string;
  gender?: string;
  height?: string;
  weight?: string;
  age?: number;
  status: string;
}

export const memberProfileService = {
  // Token'dan kullanıcının profil bilgilerini getir
  async getMyProfile(): Promise<MemberProfile> {
    try {
      // /api/kullanici/Kullanici/profil endpoint'ini kullan
      const profilData = await apiClient.get<KullaniciProfilResponse>(
        "/kullanici/Kullanici/profil"
      );

      const fullName = `${profilData.Ad} ${profilData.Soyad}`;

      const profile: MemberProfile = {
        id: 0,
        name: fullName,
        email: profilData.Email,
        phone: profilData.Telefon,
        package: profilData.PaketAdi || "Paket Yok",
        packageDetails: "",
        remainingDays: profilData.KalanGun,
        totalVisits: 0, // Abonelik detayından alınabilir
        status: "aktif",
        age: profilData.Yas,
        height: profilData.Boy ? profilData.Boy.toString() : undefined,
        weight: profilData.Kilo ? profilData.Kilo.toString() : undefined,
        gender: profilData.Cinsiyet,
        birthDate: profilData.DogumTarihi,
      };

      console.log("=== Backend Response ===");
      console.log("Full backend data:", profilData);
      console.log("DogumTarihi (backend):", profilData.DogumTarihi);
      console.log("Cinsiyet (backend):", profilData.Cinsiyet);
      console.log("Boy (backend):", profilData.Boy);
      console.log("Kilo (backend):", profilData.Kilo);
      console.log("Profile birthDate (mapped):", profile.birthDate);
      console.log("Profile gender (mapped):", profile.gender);

      return profile;
    } catch (error) {
      console.error("Get member profile error:", error);
      throw error;
    }
  },

  // Profil bilgilerini güncelle
  async updateMyProfile(profileData: Partial<MemberProfile>): Promise<void> {
    try {
      // Doğum tarihi formatını düzenle (DD.MM.YYYY -> ISO Date)
      let dogumTarihi = null;
      if (profileData.birthDate) {
        const [day, month, year] = profileData.birthDate.split(".");
        if (day && month && year) {
          dogumTarihi = new Date(`${year}-${month}-${day}`).toISOString();
        }
      }

      const requestBody: any = {};

      // Sadece dolu alanları gönder
      if (profileData.name) {
        requestBody.Ad = profileData.name.split(" ")[0];
        requestBody.Soyad =
          profileData.name.split(" ").slice(1).join(" ") || "";
      }
      if (profileData.email) requestBody.Email = profileData.email;
      if (profileData.phone) requestBody.Telefon = profileData.phone;
      if (dogumTarihi) requestBody.DogumTarihi = dogumTarihi;
      if (profileData.gender) requestBody.Cinsiyet = profileData.gender;

      // Boy ve kilo için backend'in beklediği format: 0'dan büyük olmalı
      // Eğer değer girilmemişse veya 0'sa hiç gönderme
      if (profileData.height) {
        const heightNum = parseFloat(profileData.height);
        if (heightNum > 0) {
          requestBody.Boy = heightNum;
        }
      }
      if (profileData.weight) {
        const weightNum = parseFloat(profileData.weight);
        if (weightNum > 0) {
          requestBody.Kilo = weightNum;
        }
      }

      console.log("=== Update Request ===");
      console.log("Request Body:", JSON.stringify(requestBody, null, 2));

      // /api/kullanici/Kullanici/uye-guncelle endpoint'ini kullan
      await apiClient.put("/kullanici/Kullanici/uye-guncelle", requestBody);
    } catch (error) {
      console.error("Update member profile error:", error);
      throw error;
    }
  },
};
