// services/trainer/trainerAvailabilityService.ts
import { apiClient } from "@/services/apiClient";

// TimeSpan'ı parse etmek için helper
const parseTimeSpan = (
  timeSpan: string,
): { hours: number; minutes: number } => {
  const parts = timeSpan.split(":");
  return {
    hours: parseInt(parts[0]),
    minutes: parseInt(parts[1]),
  };
};

// TimeSpan'ı string'e dönüştürmek için helper
const timeToTimeSpan = (hour: number, minute: number = 0): string => {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;
};

// Frontend tarih/saat formatı
export interface TimeSlot {
  id?: number; // Müsaitlik ID'si (backend'den gelen slot'lar için)
  start: string; // "HH:mm" formatı
  end: string; // "HH:mm" formatı
}

export interface DaySchedule {
  day: string;
  timeRanges: TimeSlot[];
}

// Backend'den gelen slot tipi
export interface SlotDto {
  Id: number; // Müsaitlik ID'si
  Baslangic: string; // "HH:mm:ss"
  Bitis: string; // "HH:mm:ss"
}

// Backend'den gelen günlük plan tipi
export interface GunlukPlanDto {
  Tarih: string; // ISO date
  GunAdi: string;
  Slotlar: SlotDto[];
}

// Backend'den gelen haftalık program tipi
export interface AntrenorHaftalikProgramDto {
  ToplamKotaSaat: number;
  HarcananSaat: number;
  KalanSaat: number;
  HaftalikDersSayisi: number;
  HaftalikTakvim: GunlukPlanDto[];
}

// Müsaitlik ekleme request tipi
export interface MusaitlikHaftalikDto {
  GunAdi: string;
  BaslangicSaati: string; // "HH:mm:ss"
  BitisSaati: string; // "HH:mm:ss"
}

// Çalışma günleri response tipi
export interface CalismaGunleriResponse {
  success: boolean;
  message: string;
  gunler: Array<{
    Gun: string;
  }>;
}

export const trainerAvailabilityService = {
  /**
   * Antrenörün haftalık müsaitlik programını getir
   */
  async getWeeklyAvailability(): Promise<AntrenorHaftalikProgramDto> {
    try {
      const data = await apiClient.get<AntrenorHaftalikProgramDto>(
        "/antrenor/musaitlik/haftalik-ozet-takvim",
      );
      console.log("✅ Weekly availability loaded:", data);
      return data;
    } catch (error) {
      console.error("❌ Get weekly availability error:", error);
      throw error;
    }
  },

  /**
   * Antrenörün çalışma günlerini getir
   */
  async getWorkingDays(): Promise<string[]> {
    try {
      const data = await apiClient.get<CalismaGunleriResponse>(
        "/antrenor/musaitlik/calisma-gunleri",
      );
      console.log("✅ Working days loaded:", data);

      if (!data.success || !data.gunler) {
        return [];
      }

      return data.gunler.map((g) => g.Gun);
    } catch (error) {
      console.error("❌ Get working days error:", error);
      throw error;
    }
  },

  /**
   * Müsaitlik takvimini kaydet (haftalık program)
   * Frontend'den gelen DaySchedule[] formatında veriyi Backend'in beklediği formata dönüştürür
   */
  async saveWeeklyAvailability(schedule: DaySchedule[]): Promise<void> {
    try {
      // Tüm zaman aralıklarını backend'e gönder
      // Her zaman aralığı ayrı bir POST isteği olacak
      const errors: string[] = [];
      let successCount = 0;

      for (const daySchedule of schedule) {
        for (const timeRange of daySchedule.timeRanges) {
          // Yeni eklenen slot'ları (ID < 0) kaydet
          if (timeRange.id && timeRange.id < 0) {
            try {
              // "HH:mm" formatını "HH:mm:ss" formatına dönüştür
              const basHour = parseInt(timeRange.start.split(":")[0]);
              const basMin = parseInt(timeRange.start.split(":")[1]);
              const bitHour = parseInt(timeRange.end.split(":")[0]);
              const bitMin = parseInt(timeRange.end.split(":")[1]);

              const dto: MusaitlikHaftalikDto = {
                GunAdi: daySchedule.day,
                BaslangicSaati: timeToTimeSpan(basHour, basMin),
                BitisSaati: timeToTimeSpan(bitHour, bitMin),
              };

              const response = await apiClient.post<{
                success: boolean;
                message: string;
              }>("/antrenor/musaitlik/musaitlik-ekle", dto);

              console.log("✅ Availability slot saved:", response);
              successCount++;
            } catch (slotError: any) {
              console.error("❌ Error saving single slot:", slotError);
              const errorMsg =
                slotError?.response?.data?.message ||
                slotError?.message ||
                "Bilinmeyen hata";
              errors.push(
                `${daySchedule.day} günü ${timeRange.start}-${timeRange.end}: ${errorMsg}`,
              );
            }
          }
        }
      }

      // Eğer hiç başarılı olmadıysa hata fırla
      if (successCount === 0 && errors.length > 0) {
        throw new Error(errors.join("\n"));
      }

      // Kısmi hata olursa uyar ama başarılı işle
      if (errors.length > 0) {
        console.warn("⚠️ Some slots failed:", errors);
      }

      console.log(`✅ Successfully saved ${successCount} slot(s)`);
    } catch (error) {
      console.error("❌ Save weekly availability error:", error);
      throw error;
    }
  },

  /**
   * Müsaitlik takvimini Frontend formatına dönüştür
   */
  convertToDaySchedule(
    haftalikProgram: AntrenorHaftalikProgramDto,
  ): DaySchedule[] {
    const dayScheduleMap: { [key: string]: DaySchedule } = {};

    haftalikProgram.HaftalikTakvim.forEach((gunPlan) => {
      if (!dayScheduleMap[gunPlan.GunAdi]) {
        dayScheduleMap[gunPlan.GunAdi] = {
          day: gunPlan.GunAdi,
          timeRanges: [],
        };
      }

      gunPlan.Slotlar.forEach((slot) => {
        const basZaman = slot.Baslangic.substring(0, 5); // "HH:mm" al
        const bitZaman = slot.Bitis.substring(0, 5); // "HH:mm" al

        dayScheduleMap[gunPlan.GunAdi].timeRanges.push({
          id: slot.Id, // Backend'den gelen müsaitlik ID'si
          start: basZaman,
          end: bitZaman,
        });
      });
    });

    return Object.values(dayScheduleMap);
  },

  /**
   * Haftalık toplam saati hesapla
   */
  calculateTotalHours(schedule: DaySchedule[]): number {
    let total = 0;
    schedule.forEach((daySchedule) => {
      daySchedule.timeRanges.forEach((range) => {
        const start = parseInt(range.start.split(":")[0]);
        const end = parseInt(range.end.split(":")[0]);
        total += end - start;
      });
    });
    return total;
  },

  /**
   * Müsaitlik ID'sine göre sil
   */
  async deleteAvailability(id: number): Promise<{
    success: boolean;
    message: string;
    iptalEdilenRandevuSayisi?: number;
    detay?: string;
  }> {
    try {
      console.log(`🗑️ Deleting availability with ID: ${id}`);

      const data = await apiClient.delete<{
        success: boolean;
        message: string;
        iptalEdilenRandevuSayisi: number;
        detay: string;
      }>(`/antrenor/musaitlik/musaitlik-sil/${id}`);

      console.log("✅ Availability deleted successfully:", data);
      return data;
    } catch (error: any) {
      console.error("❌ Delete availability error:", {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        url: error?.response?.config?.url,
      });
      throw error;
    }
  },
};
