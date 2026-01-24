import { apiClient } from "../apiClient";

export interface TelafiDersDto {
  TelafiId: number;
  UyeAdSoyad: string;
  DersTuru: string;
  IptalTarihi: string;
  IptalSaati: string;
  YeniRandevuId: number | null;
  YeniTarih: string | null;
  YeniSaat: string | null;
  SonKullanimTarihi: string | null;
  KullanildiMi: boolean;
}

export interface AntrenorTelafiPaneliDto {
  Bekleyenler: TelafiDersDto[];
  Planlananlar: TelafiDersDto[];
  Tamamlananlar: TelafiDersDto[];
}

class TelafiDersService {
  /**
   * Antrenörün telafi panelini getir (3 kategoride)
   */
  async getTelafiPaneli(): Promise<AntrenorTelafiPaneliDto> {
    try {
      console.log("📋 Telafi paneli yükleniyor...");
      const data = await apiClient.get<AntrenorTelafiPaneliDto>(
        "/antrenor/telafi-dersler/telafi-paneli"
      );
      console.log("✅ Telafi paneli yüklendi:", data);
      return data;
    } catch (error) {
      console.error("❌ Telafi paneli yükleme hatası:", error);
      throw error;
    }
  }

  /**
   * Telafi dersini onayla
   */
  async telafiOnayla(telafiId: number): Promise<{
    message: string;
  }> {
    try {
      console.log(`✅ Telafi onaylanıyor: ${telafiId}`);
      const data = await apiClient.post<{
        message: string;
      }>(`/antrenor/telafi-dersler/onayla/${telafiId}`, {});

      console.log("✅ Telafi onaylandı:", data);
      return data;
    } catch (error: any) {
      console.error("❌ Telafi onay hatası:", {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
      });
      throw error;
    }
  }

  /**
   * Telafi dersini reddet
   */
  async telafiReddet(telafiId: number): Promise<{
    message: string;
  }> {
    try {
      console.log(`❌ Telafi reddediliyor: ${telafiId}`);
      const data = await apiClient.post<{
        message: string;
      }>(`/antrenor/telafi-dersler/reddet/${telafiId}`, {});

      console.log("✅ Telafi reddedildi:", data);
      return data;
    } catch (error: any) {
      console.error("❌ Telafi red hatası:", {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
      });
      throw error;
    }
  }
}

export const telafiDersService = new TelafiDersService();
