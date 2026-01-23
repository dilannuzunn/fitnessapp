// services/admin/memberService.ts
import { apiClient } from "@/services/apiClient";

export interface MemberResponse {
  Id?: number;
  gender: string;
  Ad: string;
  Soyad: string;
  Telefon: string;
  Email?: string;
  PaketAdi: string;
  KalanGun: number;
  ToplamGiris?: number;
  Cinsiyet?: string;
  DogumTarihi?: string;
  Fotograf?: string;
}

export interface MemberDetailResponse {
  Id: number;
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon: string;
  Rol: number;
  DogumTarihi?: string;
  Cinsiyet?: number;
  AcilDurumTel?: string;
  Notlar?: string;
  PaketAdi?: string;
  Fotograf?: string;
}

// Frontend format
export interface Member {
  id: number;
  name: string;
  phone: string;
  email?: string;
  package: string;
  birthDate?: string;
  gender?: "Erkek" | "Kadın";
  emergencyContact?: string;
  notes?: string;
  fotograf?: string;
}

// Backend'den gelen detayı frontend formatına dönüştür
export const mapMemberDetailToFrontend = (
  detail: MemberDetailResponse,
): Member => {
  return {
    id: detail.Id,
    name: `${detail.Ad} ${detail.Soyad}`,
    phone: detail.Telefon,
    email: detail.Email,
    package: detail.PaketAdi || "Paket Yok",
    birthDate: detail.DogumTarihi,
    gender: detail.Cinsiyet === 1 ? "Kadın" : "Erkek",
    emergencyContact: detail.AcilDurumTel,
    notes: detail.Notlar,
    fotograf: detail.Fotograf,
  };
};

// Frontend'den gelen veriyi backend formatına dönüştür
export const mapMemberFrontendToBackend = (member: any): any => {
  // Modal'dan "Ad" ve "Soyad" ayrı ayrı geliyorsa onları kullan
  // Yoksa "name" alanını parçala
  let finalAd = member.Ad || "";
  let finalSoyad = member.Soyad || "";

  if ((!finalAd || !finalSoyad) && member.name) {
    const parts = member.name.split(" ");
    finalAd = parts[0];
    finalSoyad = parts.slice(1).join(" ");
  }

  // Cinsiyet kontrolü (String -> Int Enum)
  let cinsiyetValue = 0; // Varsayılan Erkek
  if (member.Cinsiyet !== undefined) {
    cinsiyetValue = member.Cinsiyet;
  } else if (member.gender === "Kadın") {
    cinsiyetValue = 1;
  }
  return {
    Ad: finalAd,
    Soyad: finalSoyad,
    Email: member.Email || member.email || "",
    Telefon: member.Telefon || member.phone || "",
    AcilDurumTel: member.AcilDurumTel || member.emergencyContact || "",
    Rol: 0,
    DogumTarihi: member.DogumTarihi || member.birthDate || null,
    Cinsiyet:
      member.Cinsiyet !== undefined
        ? member.Cinsiyet
        : member.gender === "Kadın"
          ? 1
          : 0,
    Notlar: member.Notlar || member.notes || "",
    PaketId: member.PaketId || member.selectedPackageId || 0,
    Fotograf: member.fotograf || member.fotograf, // Modal 'fotograf' gönderiyor, Backend 'Fotograf' istiyor
  };
};

const prepareMemberForBackend = (member: any) => {
  // İsim "Ahmet Yılmaz" şeklindeyse böl, yoksa mevcut Ad/Soyad'ı kullan
  let finalAd = member.Ad || "";
  let finalSoyad = member.Soyad || "";

  if (!finalAd && member.name) {
    const parts = member.name.split(" ");
    finalAd = parts[0];
    finalSoyad = parts.slice(1).join(" ");
  }
  let cinsiyetValue = 0; // Varsayılan: Erkek (0)
  if (member.Cinsiyet !== undefined && member.Cinsiyet !== null) {
    cinsiyetValue = Number(member.Cinsiyet); // Sayıya çevirmeyi garantiye al
  }
  // 2. Yedek Kontrol: String olarak geldiyse
  else if (member.gender === "Kadın") {
    cinsiyetValue = 1;
  }
  // Backend DTO formatı (Harf büyüklüklerine dikkat!)
  return {
    Ad: finalAd,
    Soyad: finalSoyad,
    Email: member.Email || member.email || "",
    Telefon: member.Telefon || member.phone || "",
    AcilDurumTel: member.AcilDurumTel || member.emergencyContact || "",
    Rol: 0, // Üye
    DogumTarihi: member.DogumTarihi || member.birthDate || null, // null kabul eder mi DTO'ya bakmalı, etmezse undefined
    Cinsiyet: cinsiyetValue,
    Notlar: member.Notlar || member.notes || "",
    PaketId: member.PaketId || member.selectedPackageId || 0, // Paket ID önemli
    Fotograf: member.fotograf, // Fotoğraf objesi { uri, type, name }
  };
};

const createFormData = (backendData: any) => {
  const formData = new FormData();

  Object.entries(backendData).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      // Fotoğraf kontrolü (uri, type, name içeren obje)
      // Fotoğraf yükleme başarısız olması durumunda ve Firebase'e erişemezse
      // fotoğrafı göndermemeyi tercih et
      if (
        key === "Fotograf" &&
        typeof value === "object" &&
        (value as any).uri
      ) {
        // Fotoğraf varsa FormData'ya ekle
        // @ts-ignore
        formData.append(key, value);
      } else if (key !== "Fotograf") {
        // Diğer veriler string (fotoğraf hariç)
        formData.append(key, value.toString());
      }
      // Fotoğraf null/undefined ise ekleme
    }
  });
  return formData;
};

export const memberService = {
  // Tüm paketleri getir
  async getAllPackages(): Promise<any[]> {
    return await apiClient.get<any[]>("/admin/Paket");
  },

  // Aktif üyeleri getir
  async getActiveMembers(): Promise<MemberResponse[]> {
    try {
      const activeMembers = await apiClient.get<any[]>(
        "/admin/Uye/liste-aktif",
      );
      return activeMembers.map((member: any) => ({
        Id: member.Id,
        Ad: member.Ad || "",
        Soyad: member.Soyad || "",
        Telefon: member.Telefon || "",
        PaketAdi: member.PaketAdi || "Paket Yok",
        KalanGun: member.KalanGun || 0,
        Fotograf: member.Fotograf || "",
        Cinsiyet: member.Cinsiyet || "",
        gender: member.Cinsiyet === 1 ? "Kadın" : "Erkek",
      }));
    } catch (error) {
      console.error("Get active members error:", error);
      return [];
    }
  },

  // Pasif üyeleri getir
  async getPassiveMembers(): Promise<MemberResponse[]> {
    try {
      const passiveMembers = await apiClient.get<any[]>(
        "/admin/Uye/liste-pasif",
      );
      return passiveMembers.map((member: any) => ({
        Id: member.Id,
        Ad: member.Ad || "",
        Soyad: member.Soyad || "",
        Telefon: member.Telefon || "",
        PaketAdi: member.PaketAdi || "Paket Yok",
        KalanGun: member.KalanGun || 0,
        Fotograf: member.Fotograf || "",
        Cinsiyet: member.Cinsiyet || "",
        gender: member.Cinsiyet === 1 ? "Kadın" : "Erkek",
      }));
    } catch (error) {
      console.error("Get passive members error:", error);
      return [];
    }
  },

  // Tüm üyeleri getir
  async getAllMembers(): Promise<MemberResponse[]> {
    try {
      // Önce aktif abonelikli üyeleri al
      console.log("Trying to get active members from /liste endpoint...");

      try {
        const activeMembers = await apiClient.get<any[]>("/admin/Uye/liste");
        console.log(
          "Active members response RAW:",
          JSON.stringify(activeMembers, null, 2),
        );
        console.log("Number of active members:", activeMembers.length);

        if (activeMembers.length > 0) {
          // Format dönüştür - Backend PascalCase formatından
          return activeMembers.map((member: any) => ({
            Id: member.Id,
            Ad: member.Ad || "",
            Soyad: member.Soyad || "",
            Telefon: member.Telefon || "",
            PaketAdi: member.PaketAdi || "Paket Yok",
            KalanGun: member.KalanGun || 0,
            Fotograf: member.Fotograf || "",
            Cinsiyet: member.Cinsiyet || "",
            gender: member.Cinsiyet === 1 ? "Kadın" : "Erkek",
          }));
        }
      } catch (error) {
        console.log("Active members endpoint error:", error);
      }

      console.log(
        "No active members found, falling back to all members list...",
      );

      // Geçici: Tüm üyeleri göster (abonelik filtresi olmadan)
      const members = await apiClient.get<any[]>(
        "/admin/Uye/kullanici-listesi-Ders",
      );

      // Format dönüştür - kullanici-listesi-Ders formatından normal format'a
      return members.map((member: any) => ({
        Ad: member.AdSoyad ? member.AdSoyad.split(" ")[0] : "",
        Soyad: member.AdSoyad
          ? member.AdSoyad.split(" ").slice(1).join(" ")
          : "",
        Telefon: member.Telefon || "",
        PaketAdi: "Abonelik Kontrolü Gerekli", // Bu endpoint'te paket bilgisi yok
        KalanGun: 0, // Bu endpoint'te kalan gün bilgisi yok
        Cinsiyet: member.Cinsiyet || "",
        gender: member.Cinsiyet === 1 ? "Kadın" : "Erkek", // Varsayım: 1 Kadın, 0 Erkek
      }));
    } catch (error) {
      console.error("Get members error:", error);
      throw error;
    }
  },

  // Paket adından paket ID'sini ve süresini bul
  async getPackageByName(
    packageName: string,
  ): Promise<{ id: number; duration: number } | null> {
    try {
      console.log("Getting all packages...");
      const packages = await this.getAllPackages();
      console.log("All packages from backend:", packages);
      console.log("Looking for package:", packageName);

      const foundPackage = packages.find((pkg: any) => {
        console.log(`Comparing "${pkg.paket_adi}" with "${packageName}"`);
        return pkg.paket_adi === packageName;
      });

      console.log("Found package:", foundPackage);

      return foundPackage
        ? {
            id: foundPackage.paket_id,
            duration: foundPackage.sure_gun || 30, // varsayılan 30 gün
          }
        : null;
    } catch (error) {
      console.error("Get package by name error:", error);
      return null;
    }
  },

  // Pasif üyeyi aktif et - paket ekle
  async activatePassiveMember(userId: number, packageId: number): Promise<any> {
    try {
      const response = await apiClient.post<any>(
        "/admin/Uye/pasif-uye-aktifle",
        {
          KullaniciId: userId,
          PaketId: packageId,
        },
      );
      return response;
    } catch (error: any) {
      console.error("Activate passive member error:", error);
      throw error;
    }
  },

  // Paket adından sadece paket ID'sini bul (backward compatibility)
  async getPackageIdByName(packageName: string): Promise<number | null> {
    const packageData = await this.getPackageByName(packageName);
    return packageData ? packageData.id : null;
  },

  // Abonelik oluştur (doğrudan veritabanına)
  async createSubscription(
    userId: number,
    packageId: number,
    durationDays: number,
  ): Promise<void> {
    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + durationDays);

      const subscriptionData = {
        KullaniciId: userId,
        PaketId: packageId,
        BaslangicTarihi: startDate.toISOString(),
        BitisTarihi: endDate.toISOString(),
        durum: 0, // aktif enum değeri
      };

      console.log("Creating subscription:", subscriptionData);

      try {
        const response = await apiClient.post<string>(
          "/admin/Uye/abonelik-ekle",
          subscriptionData,
        );
        console.log("Subscription created successfully:", response);
      } catch (err) {
        console.warn("Subscription API error:", err);
      }
    } catch (error) {
      console.error("Create subscription error:", error);
    }
  },

  // Tek üye detayı getir - backend'den direkt
  async getMemberDetailById(id: number): Promise<MemberDetailResponse> {
    return await apiClient.get<MemberDetailResponse>(`/admin/Uye/${id}`);
  },

  // Telefon numarasından üye ID'sini bul
  async getMemberIdByPhone(phone: string): Promise<number | null> {
    try {
      const members = await apiClient.get<any[]>(
        "/admin/Uye/kullanici-listesi-Ders",
      );
      const foundMember = members.find((m: any) => m.Telefon === phone);
      return foundMember?.kullanici_id || null;
    } catch (error) {
      console.error("Get member ID by phone error:", error);
      return null;
    }
  },

  // Yeni üye ekle
  async addMember(member: any): Promise<void> {
    try {
      console.log("=== ADD MEMBER DEBUG ===");
      console.log("Adding member to backend:", member);

      // FormData ile gönder
      const cleanData = prepareMemberForBackend(member);
      // Sonra paketle
      const formData = createFormData(cleanData);
      try {
        await apiClient.post("/admin/Uye/ekle", formData);
        console.log("Member added successfully");
        console.log("=== ADD MEMBER DEBUG END ===");

        // Abonelik oluşturmayı try-catch ile ayrı tut
        this.createMemberSubscription(member);

        console.log("=== ADD MEMBER COMPLETE ===");
      } catch (apiError: any) {
        const errorText = apiError.message || "";
        console.error("Backend error response:", errorText);
        console.log("=== ADD MEMBER ERROR END ===");

        // Email duplicate hatası kontrolü (çeşitli formatlar)
        if (
          errorText.includes("kullanici_email_key") ||
          errorText.includes("duplicate key") ||
          errorText.includes("unique constraint") ||
          (errorText.includes("email") && errorText.includes("duplicate"))
        ) {
          throw new Error(
            "Bu email adresi zaten sistemde kayıtlı. Lütfen farklı bir email adresi kullanın.",
          );
        }

        // Primary key duplicate hatası
        if (
          errorText.includes("kullanici_pkey") ||
          errorText.includes("primary key")
        ) {
          throw new Error(
            "Kullanıcı ID conflict hatası. Lütfen tekrar deneyin.",
          );
        }

        // Telefon duplicate hatası kontrolü
        if (
          errorText.includes("kullanici_telefon_key") ||
          (errorText.includes("telefon") && errorText.includes("unique"))
        ) {
          throw new Error(
            "Bu telefon numarası zaten sistemde kayıtlı. Lütfen farklı bir telefon numarası kullanın.",
          );
        }

        // Genel entity framework hataları
        if (errorText.includes("saving the entity changes")) {
          throw new Error(
            "Bu bilgilerle üye eklenemiyor. Email veya telefon numarası zaten kullanımda olabilir.",
          );
        }

        throw new Error(`Üye eklenirken hata oluştu. Detay: ${errorText}`);
      }
    } catch (error) {
      console.error("Add member error:", error);
      throw error;
    }
  },

  // Ayrı fonksiyon: Üye aboneliği oluştur
  async createMemberSubscription(member: any): Promise<void> {
    try {
      console.log("Checking for package info...");
      console.log("member.paketAdi:", member.paketAdi);
      console.log("member.PaketAdi:", member.PaketAdi);
      console.log("Member object keys:", Object.keys(member));

      const packageName = member.paketAdi || member.PaketAdi;
      console.log("Final package name:", packageName);

      if (packageName && packageName !== "") {
        console.log("=== CREATING SUBSCRIPTION ===");
        console.log("Creating subscription for package:", packageName);

        try {
          // Paket bilgilerini al (ID ve süre)
          console.log("Getting package info for:", packageName);
          const packageData = await this.getPackageByName(packageName);
          console.log("Found package data:", packageData);

          if (packageData) {
            // Üye listesini çek ve yeni eklenen üyeyi bul
            console.log("Getting member list to find new member...");
            const members = await apiClient.get<any[]>(
              "/admin/Uye/kullanici-listesi-Ders",
            );
            console.log("All members from API:", members);

            // Telefon ile üyeyi bul
            const newMember = members.find((m: any) => {
              return (
                m.Telefon === member.Telefon || m.Telefon === member.telefon
              );
            });
            console.log("Found new member:", newMember);

            if (newMember && newMember.kullanici_id) {
              // Paket süresini kullanarak abonelik oluştur
              console.log(
                `Creating ${packageData.duration}-day subscription for member ID:`,
                newMember.kullanici_id,
              );
              await this.createSubscription(
                newMember.kullanici_id,
                packageData.id,
                packageData.duration,
              );
              console.log("Subscription creation attempt completed");
            } else {
              console.warn("New member not found in list or missing ID");
            }
          } else {
            console.warn("Package data not found for:", packageName);
          }
        } catch (subscriptionError) {
          console.error("Subscription creation error:", subscriptionError);
        }

        console.log("=== SUBSCRIPTION CREATION END ===");
      } else {
        console.log("No package name provided, skipping subscription");
      }
    } catch (error) {
      console.error("Create member subscription error:", error);
    }
  },

  // Üye güncelle
  async updateMember(id: number, member: any): Promise<MemberDetailResponse> {
    try {
      console.log("=== SERVICE: UPDATE MEMBER ===");
      const cleanData = prepareMemberForBackend(member);
      const formData = createFormData(cleanData);
      const response = await apiClient.put<MemberDetailResponse>(
        `/admin/Uye/duzenle/${id}`,
        formData,
      );

      // Eğer paket değiştiyse abonelik de güncelle
      // Ama güncelleme sırasında tüm paketleri çekmemek için
      // updateMember içinde paket update'ı yapma - frontend'den manuel yapılabilir
      // veya backend'e paket ID'sini FormData'ya ekle

      return response;
    } catch (error) {
      console.error("Update error:", error);
      throw error;
    }
  },

  // Üyenin aboneliğini güncelle - mevcut aboneliği sonlandırıp yenisini oluştur
  async updateMemberSubscription(
    userId: number,
    newPackageName: string,
  ): Promise<void> {
    try {
      console.log(
        "Updating subscription for user:",
        userId,
        "to package:",
        newPackageName,
      );

      // Yeni paket bilgilerini al
      const packageData = await this.getPackageByName(newPackageName);

      if (!packageData) {
        console.warn("Package not found:", newPackageName);
        return;
      }

      // Pasif üyeyi aktif et endpoint'ini kullan (paket güncellemesi için)
      // Backend'deki pasif-uye-aktifle endpoint'i aslında abonelik oluşturuyor
      await apiClient.post<any>("/admin/Uye/pasif-uye-aktifle", {
        KullaniciId: userId,
        PaketId: packageData.id,
      });

      console.log("Member subscription updated successfully");
    } catch (error) {
      console.error("Update member subscription error:", error);
      throw error;
    }
  },

  // Üye sil
  async deleteMember(id: number): Promise<void> {
    await apiClient.delete(`/admin/Uye/sil/${id}`);
  },
};
