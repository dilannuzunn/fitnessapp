import { apiClient } from "@/services/apiClient";

export interface MemberTrainerResponse {
  Id: number;
  Ad: string;
  Soyad: string;
  Email: string;
  Telefon?: string;
  Cinsiyet: string;
  DogumTarihi?: string;
  // ✅ İzin tarihleri (DD.MM.YYYY formatında)
  LeaveStartDate?: string;
  LeaveEndDate?: string;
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

  // Antrenör ders detay bilgilerini getir
  async getAntrenorDersDetay(antrenorId: number): Promise<any> {
    try {
      console.log(`Fetching trainer lesson details for trainer ${antrenorId}`);

      const response = await apiClient.get<any>(
        `/uye/Musaitlik/antrenor-dersi-detay/${antrenorId}`,
      );

      console.log("✅ Trainer detail loaded:", response);
      return response;
    } catch (error) {
      console.error("Get antrenor ders detay error:", error);
      throw error;
    }
  },

  // Toplu ders talep oluştur
  async createBulkLessonRequests(
    antrenorId: number,
    secilenSaatler: Array<{
      MusaitlikId: number;
      BaslangicSaati: string;
    }>,
  ): Promise<any> {
    try {
      console.log(
        `Creating bulk lesson requests for trainer ${antrenorId}`,
        secilenSaatler,
      );

      const response = await apiClient.post<any>(
        `/uye/Musaitlik/toplu-talep-olustur`,
        {
          AntrenorId: antrenorId,
          SecilenSaatler: secilenSaatler,
        },
      );

      console.log("✅ Bulk lesson requests created:", response);
      return response;
    } catch (error) {
      console.error("Create bulk lesson requests error:", error);
      throw error;
    }
  },
};
