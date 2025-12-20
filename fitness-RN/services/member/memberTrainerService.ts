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
  };
}

// Backend'den gelen format
interface BackendTrainerResponse {
  AntrenorId: number;
  Ad: string;
  Soyad: string;
  Fotograf?: string;
  AylikUyeKapasitesi: number;
  Uzmanliklar: string[];
}

export const memberTrainerService = {
  // Tüm aktif (izinli olmayan) antrenörleri getir
  async getAllTrainers(): Promise<MemberTrainerResponse[]> {
    try {
      console.log("Fetching trainers from backend...");
      const response = await apiClient.get<BackendTrainerResponse[]>(
        "/admin/Antrenor"
      );
      console.log("Raw trainer response:", JSON.stringify(response, null, 2));

      // Backend response'unu frontend formatına dönüştür
      const mappedTrainers: MemberTrainerResponse[] = response.map(
        (trainer) => ({
          Id: trainer.AntrenorId,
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
          },
        })
      );

      console.log("Mapped trainers:", mappedTrainers.length);
      return mappedTrainers;
    } catch (error) {
      console.error("Get all trainers error:", error);
      throw error;
    }
  },
};
