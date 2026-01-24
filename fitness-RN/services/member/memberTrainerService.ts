import { apiClient } from "@/services/apiClient";

export interface MemberTrainerResponse {
  Id: number;
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon?: string;
  Cinsiyet: string;
  DogumTarihi?: string;
  AntrenorBilgi?: {
    SaatlikUcret?: number;
    Fotograf?: string;
    İzinDurumu: string; // "calisiyor" veya "izinli"
    SalonId: number;
    DeneyimYili: number;
    SertifikaYolu?: string;
    AylikUyeKapasitesi: number;
    Uzmanliklar: string[];
    CalismaGunleri?: Array<{
      Gun: string;
      Dolu: boolean;
    }>;
  };
}

// Backend'den gelen format
interface BackendTrainerResponse {
  Id: number; // Backend'den gelen antrenör ID
  Ad: string;
  Soyad: string;
  Fotograf?: string;
  AylikUyeKapasitesi: number;
  Uzmanliklar: string[];
  CalismaGunleri?: Array<{
    Gun: string;
    Dolu: boolean;
  }>;
}

export const memberTrainerService = {
  // Tüm aktif (izinli olmayan) antrenörleri getir
  async getAllTrainers(): Promise<MemberTrainerResponse[]> {
    try {
      console.log("Fetching trainers from backend...");
      const response =
        await apiClient.get<BackendTrainerResponse[]>("/admin/antrenor");
      console.log("Raw trainer response:", JSON.stringify(response, null, 2));

      // Backend response'unu frontend formatına dönüştür
      const mappedTrainers: MemberTrainerResponse[] = response.map(
        (trainer) => {
          // MOCK: Backend'den gelene kadar varsayılan çalışma günleri
          const mockCalismaGunleri =
            trainer.CalismaGunleri && trainer.CalismaGunleri.length > 0
              ? trainer.CalismaGunleri
              : [
                  { Gun: "Pazartesi", Dolu: false },
                  { Gun: "Salı", Dolu: false },
                  { Gun: "Çarşamba", Dolu: false },
                  { Gun: "Perşembe", Dolu: false },
                  { Gun: "Cuma", Dolu: false },
                  { Gun: "Cumartesi", Dolu: false },
                  // Pazar için Dolu: true - izinli gün
                ];

          return {
            Id: trainer.Id, // Backend'den gelen Id'yi doğrudan kullan
            Ad: trainer.Ad,
            Soyad: trainer.Soyad,
            Email: "",
            Telefon: "",
            Cinsiyet: "",
            AntrenorBilgi: {
              Fotograf: trainer.Fotograf,
              İzinDurumu: "calisiyor",
              SalonId: 0,
              DeneyimYili: 0,
              AylikUyeKapasitesi: trainer.AylikUyeKapasitesi,
              Uzmanliklar: trainer.Uzmanliklar || [],
              CalismaGunleri: mockCalismaGunleri,
            },
          };
        },
      );

      console.log("Mapped trainers:", mappedTrainers.length);
      return mappedTrainers;
    } catch (error) {
      console.error("Get all trainers error:", error);
      throw error;
    }
  },

  // Antrenörün müsait saatleri ve kalan kotasını getir
  async getTrainerAvailability(trainerId: number): Promise<{
    availableSlots: Array<{
      GunAdi: string;
      Tarih: string;
      Slotlar: Array<{
        MusaitlikId: number;
        Baslangic: string;
        Bitis: string;
        DoluMu: boolean;
      }>;
    }>;
    remainingQuota: number;
  }> {
    try {
      // Seçilen günleri al (pazartesiden cumartesiye)
      const days = [
        "Pazartesi",
        "Salı",
        "Çarşamba",
        "Perşembe",
        "Cuma",
        "Cumartesi",
      ];

      // Query string olarak gönder: gunler=Pazartesi&gunler=Salı&gunler=...
      const queryString = days
        .map((day) => `gunler=${encodeURIComponent(day)}`)
        .join("&");

      const response = await apiClient.get<{
        availableSlots: Array<{
          GunAdi: string;
          Tarih: string;
          Slotlar: Array<{
            MusaitlikId: number;
            Baslangic: string;
            Bitis: string;
            DoluMu: boolean;
          }>;
        }>;
        remainingQuota: number;
      }>(`/uye/Musaitlik/gun-bazli-musait/${trainerId}?${queryString}`);

      console.log("Trainer availability response:", response);

      return {
        availableSlots: response.availableSlots || [],
        remainingQuota: response.remainingQuota || 16,
      };
    } catch (error) {
      console.error("Get trainer availability error:", error);
      // Fallback döndür
      return {
        availableSlots: [],
        remainingQuota: 16,
      };
    }
  },
};
