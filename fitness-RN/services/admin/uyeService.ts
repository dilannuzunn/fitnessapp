// services/admin/memberService.ts
const API_BASE_URL = "http://localhost:5196/api";

export interface MemberResponse {
  Ad: string;
  Soyad: string;
  Telefon: string;
  PaketAdi: string;
  KalanGun: number;
}

export interface MemberDetailResponse {
  id: number;
  ad: string;
  soyad: string;
  email: string;
  telefon: string;
  rol: string;
  dogumTarihi?: string;
  cinsiyet?: string;
  acilDurumTel?: string;
  notlar?: string;
  paketAdi: string; // Backend'te gerekli field
}

export const memberService = {
  // Tüm paketleri getir
  async getAllPackages(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Paket`, {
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
      console.error("Get packages error:", error);
      throw error;
    }
  },

  // Tüm üyeleri getir
  async getAllMembers(): Promise<MemberResponse[]> {
    try {
      // Önce aktif abonelikli üyeleri al
      console.log("Trying to get active members from /liste endpoint...");

      try {
        const activeResponse = await fetch(`${API_BASE_URL}/admin/Uye/liste`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        console.log("Active members response status:", activeResponse.status);
        if (activeResponse.ok) {
          const activeMembers = await activeResponse.json();
          console.log(
            "Active members response RAW:",
            JSON.stringify(activeMembers, null, 2)
          );
          console.log("Number of active members:", activeMembers.length);

          if (activeMembers.length > 0) {
            // Format dönüştür - Backend PascalCase formatından
            return activeMembers.map((member: any) => ({
              Ad: member.Ad || "",
              Soyad: member.Soyad || "",
              Telefon: member.Telefon || "",
              PaketAdi: member.PaketAdi || "Paket Yok",
              KalanGun: member.KalanGun || 0,
            }));
          }
        } else {
          console.log(
            "Active members endpoint failed with status:",
            activeResponse.status
          );
        }
      } catch (error) {
        console.log("Active members endpoint error:", error);
      }

      console.log(
        "No active members found, falling back to all members list..."
      );

      // Geçici: Tüm üyeleri göster (abonelik filtresi olmadan)
      const response = await fetch(
        `${API_BASE_URL}/admin/Uye/kullanici-listesi-Ders`,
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

      const members = await response.json();

      // Format dönüştür - kullanici-listesi-Ders formatından normal format'a
      return members.map((member: any) => ({
        Ad: member.AdSoyad ? member.AdSoyad.split(" ")[0] : "",
        Soyad: member.AdSoyad
          ? member.AdSoyad.split(" ").slice(1).join(" ")
          : "",
        Telefon: member.Telefon || "",
        PaketAdi: "Abonelik Kontrolü Gerekli", // Bu endpoint'te paket bilgisi yok
        KalanGun: 0, // Bu endpoint'te kalan gün bilgisi yok
      }));
    } catch (error) {
      console.error("Get members error:", error);
      throw error;
    }
  },

  // Paket adından paket ID'sini ve süresini bul
  async getPackageByName(
    packageName: string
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

  // Paket adından sadece paket ID'sini bul (backward compatibility)
  async getPackageIdByName(packageName: string): Promise<number | null> {
    const packageData = await this.getPackageByName(packageName);
    return packageData ? packageData.id : null;
  },

  // Abonelik oluştur (doğrudan veritabanına)
  async createSubscription(
    userId: number,
    packageId: number,
    durationDays: number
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

      // Backend'te abonelik endpoint'ini çağır
      try {
        const response = await fetch(
          `${API_BASE_URL}/admin/Uye/abonelik-ekle`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(subscriptionData),
          }
        );

        console.log("Subscription response status:", response.status);
        console.log("Subscription response ok:", response.ok);

        if (response.ok) {
          const responseText = await response.text();
          console.log("Subscription created successfully:", responseText);
        } else {
          const errorText = await response.text();
          console.warn("Subscription creation failed:", errorText);
        }
      } catch (err) {
        console.warn("Subscription API error:", err);
      }
    } catch (error) {
      console.error("Create subscription error:", error);
    }
  },

  // Tek üye detayı getir
  async getMemberById(id: number): Promise<MemberDetailResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Uye/${id}`, {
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
      console.error("Get member error:", error);
      throw error;
    }
  },

  // Yeni üye ekle
  async addMember(member: Omit<MemberDetailResponse, "id">): Promise<void> {
    try {
      console.log("=== ADD MEMBER DEBUG ===");
      console.log("Adding member to backend:", member);
      console.log("Request URL:", `${API_BASE_URL}/admin/Uye/ekle`);
      console.log("Request body:", JSON.stringify(member, null, 2));

      const response = await fetch(`${API_BASE_URL}/admin/Uye/ekle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(member),
      });

      console.log("Add member response status:", response.status);
      console.log("Add member response ok:", response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Backend error response:", errorText);
        console.error("Request email was:", JSON.stringify(member, null, 2));
        console.error("Raw backend response status:", response.status);
        console.log("=== ADD MEMBER ERROR END ===");

        // Email duplicate hatası kontrolü (çeşitli formatlar)
        if (
          errorText.includes("kullanici_email_key") ||
          errorText.includes("duplicate key") ||
          errorText.includes("unique constraint") ||
          (errorText.includes("email") && errorText.includes("duplicate"))
        ) {
          throw new Error(
            "Bu email adresi zaten sistemde kayıtlı. Lütfen farklı bir email adresi kullanın."
          );
        }

        // Primary key duplicate hatası
        if (
          errorText.includes("kullanici_pkey") ||
          errorText.includes("primary key")
        ) {
          throw new Error(
            "Kullanıcı ID conflict hatası. Lütfen tekrar deneyin."
          );
        }

        // Telefon duplicate hatası kontrolü
        if (
          errorText.includes("kullanici_telefon_key") ||
          (errorText.includes("telefon") && errorText.includes("unique"))
        ) {
          throw new Error(
            "Bu telefon numarası zaten sistemde kayıtlı. Lütfen farklı bir telefon numarası kullanın."
          );
        }

        // Genel entity framework hataları
        if (errorText.includes("saving the entity changes")) {
          throw new Error(
            "Bu bilgilerle üye eklenemiyor. Email veya telefon numarası zaten kullanımda olabilir."
          );
        }

        // Diğer validation hataları
        try {
          const errorJson = JSON.parse(errorText);
          if (errorJson.errors) {
            console.error("Validation errors:", errorJson.errors);
          }
        } catch (parseError) {
          console.error("Could not parse error response as JSON");
        }

        throw new Error(`Üye eklenirken hata oluştu. Detay: ${errorText}`);
      }
      console.log("Member added successfully");
      console.log("=== ADD MEMBER DEBUG END ===");

      // Abonelik oluşturmayı try-catch ile ayrı tut
      this.createMemberSubscription(member);

      console.log("=== ADD MEMBER COMPLETE ===");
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
            const allMembersResponse = await fetch(
              `${API_BASE_URL}/admin/Uye/kullanici-listesi-Ders`
            );
            console.log(
              "Member list response status:",
              allMembersResponse.status
            );

            if (allMembersResponse.ok) {
              const members = await allMembersResponse.json();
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
                  newMember.kullanici_id
                );
                await this.createSubscription(
                  newMember.kullanici_id,
                  packageData.id,
                  packageData.duration
                );
                console.log("Subscription creation attempt completed");
              } else {
                console.warn("New member not found in list or missing ID");
              }
            } else {
              console.error("Failed to get member list for subscription");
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
  async updateMember(
    id: number,
    member: Omit<MemberDetailResponse, "id">
  ): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Uye/duzenle/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(member),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Update member error:", error);
      throw error;
    }
  },

  // Üye sil
  async deleteMember(id: number): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/Uye/sil/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Delete member error:", error);
      throw error;
    }
  },
};
