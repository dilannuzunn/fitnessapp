// services/member/memberProfileService.ts
import { apiClient } from "@/services/apiClient";

// Backend'den gelen kullanıcı profil response (/api/kullanici/profil)
interface KullaniciProfilResponse {
  Id?: number;
  KullaniciId?: number;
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
  Fotograf?: string; // Backend'ten Fotograf olarak dönüyor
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
  femaleCount?: number;
  maleCount?: number;
  profilePhoto?: string;
}

export const memberProfileService = {
  // Token'dan kullanıcının profil bilgilerini getir
  async getMyProfile(): Promise<MemberProfile> {
    try {
      // AsyncStorage'dan auth user bilgilerini al
      const AsyncStorage =
        await import("@react-native-async-storage/async-storage");
      const authUserStr = await AsyncStorage.default.getItem("authUser");
      const authUser = authUserStr ? JSON.parse(authUserStr) : null;
      const userId = authUser?.kullanici_id || authUser?.id || 0;

      // /api/kullanici/Kullanici/profil endpoint'ini kullan
      const profilData = await apiClient.get<KullaniciProfilResponse>(
        "/kullanici/Kullanici/profil",
      );

      const fullName = `${profilData.Ad} ${profilData.Soyad}`;

      const profile: MemberProfile = {
        id: profilData.Id || profilData.KullaniciId || userId || 0,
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
        profilePhoto: profilData.Fotograf, // Backend'ten Fotograf olarak geliyor
      };

      console.log("=== Backend Response ===");
      console.log("Full backend data:", profilData);
      console.log("User ID:", userId);
      console.log("Profile ID:", profile.id);
      console.log("DogumTarihi (backend):", profilData.DogumTarihi);
      console.log("Cinsiyet (backend):", profilData.Cinsiyet);
      console.log("Boy (backend):", profilData.Boy);
      console.log("Kilo (backend):", profilData.Kilo);
      console.log("Fotograf (backend):", profilData.Fotograf);
      console.log("Profile birthDate (mapped):", profile.birthDate);
      console.log("Profile gender (mapped):", profile.gender);
      console.log("Profile photo (mapped):", profile.profilePhoto);

      return profile;
    } catch (error) {
      console.error("Get member profile error:", error);
      throw error;
    }
  },

  // Kullanıcının profili tamamlanmış mı kontrol et
  async isProfileComplete(): Promise<boolean> {
    try {
      const profile = await this.getMyProfile();

      // Profil tamamlanmışlığı kontrolü: Boy ve Kilo girilmiş mi?
      const hasBasicMeasurements = !!(profile.height && profile.weight);

      console.log("=== Profil Tamamlanma Kontrolü ===");
      console.log("Boy:", profile.height);
      console.log("Kilo:", profile.weight);
      console.log("Profil tamamlanmış mı:", hasBasicMeasurements);

      return hasBasicMeasurements;
    } catch (error) {
      console.error("Profile complete check error:", error);
      // Hata durumunda false döndür (profil tamamlanmamış kabul et)
      return false;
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

      // FormData oluştur (fotoğraf için multipart/form-data gerekli)
      const formData = new FormData();
      Object.entries(requestBody).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });

      // TODO: Firebase billing enable olunca photo göndermeyi aktifleştir
      // Firebase billing disabled olduğu için geçici olarak fotoğraf göndermeyi devre dışı bıraktık
      // if (profileData.profilePhoto && profileData.profilePhoto.startsWith("file://")) {
      //   const filename = profileData.profilePhoto.split("/").pop() || "profile.jpg";
      //   const match = /\.(\w+)$/.exec(filename);
      //   const type = match ? `image/${match[1]}` : `image/jpeg`;
      //   const photoFile = { uri: profileData.profilePhoto, name: filename, type: type };
      //   formData.append("Fotograf", photoFile);
      // }

      console.log("=== Update Request ===");
      console.log("FormData appended (photo skipped due to Firebase billing)");

      // /api/kullanici/uye-guncelle endpoint'ini kullan (multipart/form-data)
      await apiClient.put("/kullanici/uye-guncelle", formData);
    } catch (error) {
      console.error("Update member profile error:", error);
      throw error;
    }
  },

  // İlk ölçüm ekle (profil tamamlama için)
  async addFirstMeasurement(boy: number, kilo: number): Promise<void> {
    try {
      const requestBody = {
        Boy: boy,
        Kilo: kilo,
      };

      console.log("=== İlk Ölçüm Request ===");
      console.log("Request Body:", JSON.stringify(requestBody, null, 2));

      // /api/kullanici/Kullanici/ilk-olcum endpoint'ini kullan
      await apiClient.post("/kullanici/Kullanici/ilk-olcum", requestBody);
    } catch (error) {
      console.error("Add first measurement error:", error);
      throw error;
    }
  },
};
