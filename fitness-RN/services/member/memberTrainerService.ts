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

export const memberTrainerService = {
  // Tüm aktif (izinli olmayan) antrenörleri getir
  async getAllTrainers(): Promise<MemberTrainerResponse[]> {
    try {
      console.log("Fetching trainers from backend...");
      const response = await apiClient.get<MemberTrainerResponse[]>(
        "/admin/Antrenor"
      );
      console.log("Raw trainer response:", JSON.stringify(response, null, 2));

      // İzinli olmayanları filtrele ("calisiyor" = aktif, "izinli" = izinde)
      const filteredTrainers = response.filter(
        (trainer) =>
          trainer.AntrenorBilgi &&
          trainer.AntrenorBilgi.İzinDurumu === "calisiyor"
      );

      console.log("Filtered trainers (active only):", filteredTrainers.length);
      return filteredTrainers;
    } catch (error) {
      console.error("Get all trainers error:", error);
      throw error;
    }
  },
};
