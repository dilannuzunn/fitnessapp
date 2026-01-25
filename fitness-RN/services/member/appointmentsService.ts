// services/member/appointmentsService.ts
import { apiClient } from "@/services/apiClient";
import { useAuthStore } from "@/store/authStore";

// Backend'den gelen grup dersi response
interface GrupDersBackendResponse {
  GrupDersId: number;
  DersIsmi: string;
  Aciklama?: string;
  MaxKatilimci: number;
  KatilimTarihi: string;
  AntrenorAdi?: string; // Eğitmen adı
  SalonAdi?: string; // Salon adı
  DersGunleri: Array<{
    Gun: string;
    BaslangicSaati?: string;
    BitisSaati?: string;
    Tarih: string; // Dinamik hesaplanan tarih
    KatildiMi: boolean; // Bu tarihte katılıp katılmadığı
    IptalMi: boolean; // İzin nedeniyle iptal edildi mi
  }>;
}

// Backend'den gelen özel randevu response
interface OzelRandevuBackendResponse {
  RandevuId: number;
  AntrenorAdi: string;
  AntrenorUzmanliklar?: string[];
  SalonAdi?: string;
  BaslangicZamani: string;
  BitisZamani: string;
  Durum: string;
  RezervasyonZamani: string;
}

// Frontend grup dersi formatı
export interface GroupClassAppointment {
  id: number;
  groupClassName: string;
  trainer: string;
  date: string;
  time: string;
  room: string;
  status: string;
  enrollmentDate: string;
  description?: string;
  maxParticipants: number;
  schedule: Array<{
    day: string;
    startTime: string;
    endTime: string;
    date: string; // Dinamik hesaplanan tarih
    isEnrolled: boolean; // Bu tarihte katılıp katılmadığı
    isCanceled?: boolean; // İzin nedeniyle iptal edildi mi
  }>;
}

// Frontend özel ders formatı
export interface PrivateLessonAppointment {
  id: number;
  trainer: string;
  trainerSpecialty: string;
  date: string;
  time: string;
  duration: string;
  room: string;
  status: string;
  bookingDate: string;
  goal?: string;
}

export const appointmentsService = {
  // Grup derslerini getir
  async getGroupClasses(): Promise<GroupClassAppointment[]> {
    try {
      const data = await apiClient.get<GrupDersBackendResponse[]>(
        "/uye/GrupDers/katildigi-dersler",
      );

      return data.map((ders, index) => {
        // DersGunleri içinden saat bilgisini al
        let timeString = "Belirtilmemiş";
        if (
          ders.DersGunleri?.length > 0 &&
          ders.DersGunleri[0].BaslangicSaati &&
          ders.DersGunleri[0].BitisSaati
        ) {
          const startTime = ders.DersGunleri[0].BaslangicSaati.substring(0, 5);
          const endTime = ders.DersGunleri[0].BitisSaati.substring(0, 5);
          timeString = `${startTime} - ${endTime}`;
        }

        // İlk gelen tarihten date string'ini oluştur (görüntü amaçlı)
        let dateString = "Belirtilmemiş";
        if (ders.DersGunleri?.length > 0 && ders.DersGunleri[0].Tarih) {
          dateString = new Date(ders.DersGunleri[0].Tarih).toLocaleDateString(
            "tr-TR",
            {
              day: "2-digit",
              month: "long",
              year: "numeric",
            },
          );
        }

        return {
          id: ders.GrupDersId,
          groupClassName: ders.DersIsmi,
          trainer: ders.AntrenorAdi || "Eğitmen",
          date: dateString,
          time: timeString,
          room: ders.SalonAdi || "Salon",
          status: "Aktif",
          enrollmentDate: ders.KatilimTarihi,
          description: ders.Aciklama,
          maxParticipants: ders.MaxKatilimci,
          schedule: ders.DersGunleri.map((gun) => ({
            day: gun.Gun,
            startTime: gun.BaslangicSaati
              ? gun.BaslangicSaati.substring(0, 5)
              : "Belirtilmemiş",
            endTime: gun.BitisSaati
              ? gun.BitisSaati.substring(0, 5)
              : "Belirtilmemiş",
            date: gun.Tarih, // Dinamik hesaplanan tarih
            isEnrolled: gun.KatildiMi, // Bu tarihte katılıp katılmadığı
            isCanceled: gun.IptalMi, // İzin nedeniyle iptal edildi mi
          })),
        };
      });
    } catch (error) {
      console.error("Get group classes error:", error);
      throw error;
    }
  },

  // Özel randevuları getir
  async getPrivateLessons(): Promise<PrivateLessonAppointment[]> {
    try {
      const data = await apiClient.get<OzelRandevuBackendResponse[]>(
        "/uye/Randevular/randevularim",
      );

      return data.map((randevu) => {
        const baslangic = new Date(randevu.BaslangicZamani);
        const bitis = new Date(randevu.BitisZamani);
        const durationMinutes = Math.floor(
          (bitis.getTime() - baslangic.getTime()) / (1000 * 60),
        );

        return {
          id: randevu.RandevuId,
          trainer: randevu.AntrenorAdi,
          trainerSpecialty:
            randevu.AntrenorUzmanliklar &&
            randevu.AntrenorUzmanliklar.length > 0
              ? randevu.AntrenorUzmanliklar.join(", ")
              : "Personal Trainer",
          date: baslangic.toLocaleDateString("tr-TR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          }),
          time: `${baslangic.toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
          })} - ${bitis.toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
          })}`,
          duration: `${durationMinutes} dk`,
          room: randevu.SalonAdi || "Özel Ders Salonu",
          status: this.mapStatus(randevu.Durum),
          bookingDate: randevu.RezervasyonZamani,
        };
      });
    } catch (error) {
      console.error("Get private lessons error:", error);
      throw error;
    }
  },

  // Backend durum değerini frontend formatına çevir
  mapStatus(backendStatus: string): string {
    const statusMap: Record<string, string> = {
      beklemede: "Planlandı",
      onaylandi: "Onaylandı",
      iptal: "İptal",
    };
    return statusMap[backendStatus.toLowerCase()] || backendStatus;
  },

  // Grup dersinden çık
  async leaveGroupClass(classId: number): Promise<void> {
    try {
      await apiClient.delete(`/uye/GrupDers/Cikis/${classId}`);
    } catch (error) {
      console.error("Leave group class error:", error);
      throw error;
    }
  },

  // Özel ders randevusu oluştur (antrenör seçerek)
  async createPrivateLessonRequest(
    trainerId: number,
    lessons: Array<{ startTime: Date; endTime: Date }>,
    notes?: string,
  ): Promise<any> {
    try {
      // Mevcut kullanıcıyı al
      const user = useAuthStore.getState().user;

      if (!user) {
        throw new Error("Kullanıcı oturumu bulunamadı");
      }

      const userId = parseInt(user.kullanici_id);

      console.log("📝 Özel ders talebinde bulun:", {
        trainerId,
        userId,
        lessonsCount: lessons.length,
      });

      // Her ders için ayrı talep oluştur
      const createdLessons = [];

      for (const lesson of lessons) {
        const requestPayload = {
          AntrenorId: trainerId,
          UyeId: userId,
          SalonId: 1, // Default salon
          BaslangicZamani: lesson.startTime.toISOString(),
          BitisZamani: lesson.endTime.toISOString(),
        };

        console.log(
          "🔄 Gönderilen istek:",
          JSON.stringify(requestPayload, null, 2),
        );

        const data = await apiClient.post(
          "/admin/Randevular/ozel-ders",
          requestPayload,
        );
        createdLessons.push(data);
      }

      console.log("✅ Private lessons created:", createdLessons);
      return {
        success: true,
        message: "Özel ders talebiniz oluşturuldu",
        lessonsCount: createdLessons.length,
        lessons: createdLessons,
      };
    } catch (error) {
      console.error("❌ Create private lesson error:", error);
      throw error;
    }
  },

  // Telafi dersi iste
  async createTelafiDersRequest(
    trainerId: number,
    startTime: Date,
    endTime: Date,
  ): Promise<any> {
    try {
      const user = useAuthStore.getState().user;

      if (!user) {
        throw new Error("Kullanıcı oturumu bulunamadı");
      }

      const userId = parseInt(user.kullanici_id);

      console.log("📝 Telafi dersi talebi oluşturuluyor:", {
        trainerId,
        userId,
        startTime,
        endTime,
      });

      // 1. Antrenörün müsaitlik bilgisini çek
      const selectedDay = startTime.toLocaleDateString("tr-TR", {
        weekday: "long",
      });

      console.log("📅 Seçilen gün:", selectedDay);

      // Query parametresi URL'ye eklenmeli
      const bosSaatlerResponse = await apiClient.get(
        `/uye/Musaitlik/gun-bazli-bos-saatler/${trainerId}?gunler=${encodeURIComponent(selectedDay)}`,
      );

      console.log("🔍 Müsaitlik bilgileri:", bosSaatlerResponse);

      // 2. Seçilen saat için MusaitlikId'sini bul
      let musaitlikId = 0;
      const startHour = startTime.getHours();
      const startMinutes = startTime.getMinutes();
      const startTimeStr = `${String(startHour).padStart(2, "0")}:${String(startMinutes).padStart(2, "0")}`;

      if (Array.isArray(bosSaatlerResponse)) {
        const dayData = bosSaatlerResponse[0];
        if (dayData && dayData.Slotlar) {
          const matchingSlot = dayData.Slotlar.find(
            (slot: any) => slot.BaslangicSaati === startTimeStr && !slot.DoluMu,
          );
          if (matchingSlot) {
            musaitlikId = matchingSlot.MusaitlikId;
          }
        }
      }

      if (musaitlikId === 0) {
        throw new Error("Seçilen saat müsait değil veya bulunamadı");
      }

      console.log("✅ MusaitlikId bulundu:", musaitlikId);

      // 3. Telafi dersi talebini oluştur
      const requestPayload = {
        AntrenorId: trainerId,
        UyeId: userId,
        SalonId: 1,
        SecilenSaatler: [
          {
            MusaitlikId: musaitlikId,
            BaslangicSaati: `${String(startHour).padStart(2, "0")}:${String(startMinutes).padStart(2, "0")}:00`, // TimeSpan format: HH:mm:ss
          },
        ],
      };

      console.log(
        "🔄 Telafi dersi isteği:",
        JSON.stringify(requestPayload, null, 2),
      );

      const data = await apiClient.post(
        "/uye/Musaitlik/toplu-talep-olustur",
        requestPayload,
      );

      console.log("✅ Telafi dersi talebi oluşturuldu:", data);
      return {
        success: true,
        message: "Telafi dersi talebi oluşturuldu",
        data,
      };
    } catch (error) {
      console.error("❌ Create telafi lesson error:", error);
      throw error;
    }
  },
};
