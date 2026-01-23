import { apiClient } from "../apiClient";

export interface HazirProgramHareket {
  hareket_id: number;
  hareket_adi: string;
  kategori?: string;
  zorluk_seviyesi?: string;
  hareket_media?: string;
}

export interface HazirProgram {
  ProgramId: number;
  ProgramAdi: string;
  OlusturulmaTarihi: string;
  Hareketler: HazirProgramHareket[];
}

export interface EklenenProgram {
  ProgramId: number;
  ProgramAdi: string;
  Hareketler: Array<{
    HareketAdi: string;
    Bolge: string;
  }>;
}

class HazirProgramService {
  // Tüm hazır programları getir
  async getHazirProgramlar(): Promise<HazirProgram[]> {
    try {
      const response = await apiClient.get<HazirProgram[]>("/uye/HazirProgram");
      return response;
    } catch (error) {
      console.error("Hazır programlar getirilemedi:", error);
      throw error;
    }
  }

  // Programa kullanıcıyı ekle
  async programaEkle(
    programId: number,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{
        success: boolean;
        message: string;
      }>(`/uye/HazirProgram/ekle/${programId}`, {});
      return response;
    } catch (error) {
      console.error("Program eklenirken hata:", error);
      throw error;
    }
  }

  // Programdan kullanıcıyı çıkar
  async programdanSil(
    programId: number,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.delete<{
        success: boolean;
        message: string;
      }>(`/uye/HazirProgram/sil/${programId}`);
      return response;
    } catch (error) {
      console.error("Program silinirken hata:", error);
      throw error;
    }
  }

  // Kullanıcının eklediği programları getir
  async getEklenenProgramlar(): Promise<EklenenProgram[]> {
    try {
      const response = await apiClient.get<EklenenProgram[]>(
        "/uye/HazirProgram/eklenen-programlar",
      );
      return response;
    } catch (error) {
      console.error("Eklenen programlar getirilemedi:", error);
      throw error;
    }
  }

  // Özel program oluştur ve backend'e kaydet
  async ozelProgramOlustur(
    programAdi: string,
    hareketIds: number[],
  ): Promise<{ success: boolean; message: string; programId: number }> {
    try {
      const response = await apiClient.post<{
        success: boolean;
        message: string;
        programId: number;
      }>("/uye/HazirProgram", {
        ProgramAdi: programAdi,
        HareketIds: hareketIds,
      });
      return response;
    } catch (error) {
      console.error("Özel program oluşturulurken hata:", error);
      throw error;
    }
  }
}

export default new HazirProgramService();
