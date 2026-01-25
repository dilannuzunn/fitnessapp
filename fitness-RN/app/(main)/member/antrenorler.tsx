import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Modal,
  TextInput as RNTextInput,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import DateInput from "@/components/DateInput";
import TimeInput from "@/components/TimeInput";
import MonthlyCalendarScheduler, {
  type LessonSchedule,
} from "@/components/MonthlyCalendarScheduler";
import {
  memberTrainerService,
  type MemberTrainerResponse,
} from "@/services/member/memberTrainerService";
import { appointmentsService } from "@/services/member/appointmentsService";
import { useAppointmentsStore } from "@/store/member/appointmentsStore";
import { apiClient } from "@/services/apiClient";
import { abonelikDetaylariService } from "@/services/member/abonelikDetaylariService";

const loadAllAppointments = async () => {
  await useAppointmentsStore.getState().loadAllAppointments();
};

export default function AntrenerlerScreen() {
  const [trainers, setTrainers] = useState<MemberTrainerResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTrainer, setSelectedTrainer] =
    useState<MemberTrainerResponse | null>(null);
  const [lessonDate, setLessonDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [notes, setNotes] = useState("");
  const [monthlyLessonHours, setMonthlyLessonHours] = useState(0); // Kalan hak
  const [totalLessonHours, setTotalLessonHours] = useState(0); // Toplam hak
  const [lessonSchedule, setLessonSchedule] = useState<LessonSchedule[]>([]);
  const [trainerBusySlots, setTrainerBusySlots] = useState<
    { date: Date; times: string[] }[]
  >([]);
  // Tüm slot verisi (MusaitlikId dahil)
  const [allSlotData, setAllSlotData] = useState<any[]>([]);

  // Antrenör detay bilgileri
  const [trainerDetay, setTrainerDetay] = useState<any>(null);

  // MOCK: Antrenörün kalan özel ders kotası (admin tarafından belirlenir)
  const [trainerQuota] = useState({
    totalHours: 16,
    usedHours: 6,
    remainingHours: 10,
  });

  const closeModal = () => {
    setModalVisible(false);
    setTrainerDetay(null);
  };

  // Çalışma günlerini MonthlyCalendarScheduler WEEK_DAYS array indeksine dönüştür
  // WEEK_DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
  // Pazartesi=0, Salı=1, Çarşamba=2, Perşembe=3, Cuma=4, Cumartesi=5, Pazar=6
  const getWorkDaysIndices = (gunler: string[]): number[] => {
    const gunHaritasi: { [key: string]: number } = {
      Pazartesi: 0,
      Salı: 1,
      Çarşamba: 2,
      Perşembe: 3,
      Cuma: 4,
      Cumartesi: 5,
      Pazar: 6,
    };
    return gunler
      .map((gun) => gunHaritasi[gun] || 0)
      .filter((idx) => idx !== undefined);
  };

  useEffect(() => {
    loadTrainers();
  }, []);

  const loadTrainers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await memberTrainerService.getAllTrainers();
      setTrainers(data);

      // Kalan özel ders hakkını çek
      try {
        const lessonRights =
          await abonelikDetaylariService.getKalanOzelDersHakki();
        setMonthlyLessonHours(lessonRights.kalanHak);
        setTotalLessonHours(lessonRights.toplamHak);
        console.log(
          "✅ Kalan özel ders hakkı:",
          lessonRights.kalanHak,
          "/ Toplam:",
          lessonRights.toplamHak,
        );
      } catch (rightsErr) {
        console.error("Ders hakları yüklenirken hata:", rightsErr);
        // Fallback olarak abonelik detaylarından dene
        try {
          const packageInfo = await abonelikDetaylariService.getAbonelikDetay();
          setMonthlyLessonHours(packageInfo.monthlyPrivateLessonHours || 0);
          setTotalLessonHours(packageInfo.monthlyPrivateLessonHours || 0);
        } catch {
          setMonthlyLessonHours(0);
          setTotalLessonHours(0);
        }
      }
    } catch (err: any) {
      console.error("Error loading trainers:", err);
      setError("Antrenörler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestLesson = async (trainer: MemberTrainerResponse) => {
    // ✅ İzin durumu kontrolü
    if (trainer.AntrenorBilgi?.İzinDurumu === "izinli") {
      let izinMetni = "Bu antrenör şu anda izinli durumdadır.";

      if (trainer.LeaveStartDate && trainer.LeaveEndDate) {
        izinMetni = `Bu antrenör şu anda izinli durumdadır.\n\nİzin Tarihleri: ${trainer.LeaveStartDate} - ${trainer.LeaveEndDate}`;
      }

      Alert.alert(
        "Antrenör İzinli",
        `${izinMetni}\n\nLütfen başka bir antrenör seçiniz veya antrenör çalışmaya başladığında tekrar ders alabilirsiniz.`,
        [
          {
            text: "Tamam",
            style: "cancel",
          },
        ],
      );
      return;
    }

    // Özel ders hakkı kontrolü
    if (monthlyLessonHours <= 0) {
      Alert.alert(
        "Paket Hakkı Yok",
        "Paketinizde özel ders hakkı bulunmamaktadır. Lütfen paket seçim sayfasından paket güncellemesi yapınız.",
        [
          {
            text: "Tamam",
            style: "cancel",
          },
        ],
      );
      return;
    }

    setSelectedTrainer(trainer);
    setModalVisible(true);
    setLessonDate("");
    setStartTime("");
    setEndTime("");
    setNotes("");
    setLessonSchedule([]);

    // Antrenör ders detay bilgilerini çek
    try {
      console.log(`Fetching antrenor-dersi-detay for trainer ${trainer.Id}`);
      const detayResponse = await memberTrainerService.getAntrenorDersDetay(
        trainer.Id,
      );

      if (detayResponse && detayResponse.success) {
        console.log("✅ Antrenör detay bilgileri:", detayResponse);

        // ✅ Antrenör izinli mi kontrol et
        if (detayResponse.izinliMi === true) {
          setModalVisible(false);
          Alert.alert(
            "Antrenör İzinli",
            `Bu antrenör şu anda izinlidir.\n\nİzin Tarihleri: ${detayResponse.izinBaslangici} - ${detayResponse.izinBitisi}\n\nLütfen başka bir antrenör seçiniz veya antrenör çalışmaya başladığında tekrar ders alabilirsiniz.`,
            [
              {
                text: "Tamam",
                style: "cancel",
              },
            ],
          );
          return;
        }

        console.log("📅 Çalışma günleri:", detayResponse.calismaGunleri);
        const workDayIndices = getWorkDaysIndices(detayResponse.calismaGunleri);
        console.log("🔢 Mapping sonrası indeksler:", workDayIndices);
        setTrainerDetay(detayResponse);

        // ✅ Çalışma günleri boş değilse uygun saatleri çek
        if (
          detayResponse.calismaGunleri &&
          detayResponse.calismaGunleri.length > 0
        ) {
          try {
            await fetchAvailableTimesForSelectedDays(
              trainer.Id,
              detayResponse.calismaGunleri,
            );
          } catch (slotError) {
            console.error("❌ Müsaitlik saatleri yüklenirken hata:", slotError);
          }

          // Kullanıcının bu antrenörle olan mevcut randevularını yükle (beklemede/onaylı)
          try {
            console.log("📥 Kullanıcının mevcut randevuları yükleniyor...");

            // Store'dan tüm özel ders randevularını al
            const privateLessons =
              useAppointmentsStore.getState().privateLessons || [];

            // Bu antrenörle olan randevuları filtrele (antrenör adı ile)
            const trainerName = `${trainer.Ad} ${trainer.Soyad}`;
            const trainerAppointments = privateLessons.filter(
              (apt: any) => apt.trainer === trainerName,
            );

            console.log("✅ Antrenörün randevuları:", trainerAppointments);

            // Mevcut randevuları dolu saatlere ekle
            const existingBusySlots: { date: Date; times: string[] }[] = [];

            trainerAppointments.forEach((apt: any) => {
              try {
                // apt.time format: "HH:mm - HH:mm"
                const timeMatch = apt.time.match(/(\d{2}):(\d{2})/);
                if (timeMatch) {
                  const startHour = timeMatch[1];
                  const startMinute = timeMatch[2];
                  const time = `${startHour}:${startMinute}`;

                  // apt.date format: "DD Month YYYY" (tr-TR)
                  const dateStr = apt.date; // örn: "26 Ocak 2026"
                  const months: { [key: string]: number } = {
                    Ocak: 0,
                    Şubat: 1,
                    Mart: 2,
                    Nisan: 3,
                    Mayıs: 4,
                    Haziran: 5,
                    Temmuz: 6,
                    Ağustos: 7,
                    Eylül: 8,
                    Ekim: 9,
                    Kasım: 10,
                    Aralık: 11,
                  };

                  const dateParts = dateStr.split(" ");
                  if (dateParts.length >= 3) {
                    const day = parseInt(dateParts[0]);
                    const monthName = dateParts[1];
                    const year = parseInt(dateParts[2]);
                    const month = months[monthName] ?? 0;

                    const startDate = new Date(year, month, day);

                    const existingSlot = existingBusySlots.find(
                      (slot) =>
                        slot.date.getFullYear() === startDate.getFullYear() &&
                        slot.date.getMonth() === startDate.getMonth() &&
                        slot.date.getDate() === startDate.getDate(),
                    );

                    if (existingSlot) {
                      if (!existingSlot.times.includes(time)) {
                        existingSlot.times.push(time);
                      }
                    } else {
                      existingBusySlots.push({
                        date: startDate,
                        times: [time],
                      });
                    }
                  }
                }
              } catch (parseErr) {
                console.warn(
                  "⚠️ Randevu tarihi parse edilemedi:",
                  apt.date,
                  parseErr,
                );
              }
            });

            console.log(
              "📌 Kullanıcının mevcut dolu saatleri:",
              existingBusySlots,
            );

            // Antrenörün dolu saatleri + kullanıcının mevcut randevuları
            setTrainerBusySlots((prevSlots) => {
              const combined = [...prevSlots, ...existingBusySlots];
              console.log("🔗 Birleştirilmiş dolu saatler:", combined);
              return combined;
            });
          } catch (existingErr) {
            console.error(
              "⚠️ Mevcut randevular yüklenirken hata:",
              existingErr,
            );
            // Devam et, bu hata kritik değil
          }
        }
      }
    } catch (error) {
      console.error("Antrenör detay bilgileri yüklenirken hata:", error);
      // Hata olsa da modal açılmaya devam et
    }
  };

  // Backend'den seçilen günlere göre boş saatleri çek
  const fetchAvailableTimesForSelectedDays = async (
    trainerId: number,
    selectedDays: string[],
  ): Promise<void> => {
    if (!trainerId) {
      throw new Error("Antrenör ID'si bulunamadı");
    }

    try {
      console.log("📥 Boş saatleri çekiliyor - Seçilen günler:", selectedDays);

      // Query string oluştur
      const queryString = selectedDays
        .map((day) => `gunler=${encodeURIComponent(day)}`)
        .join("&");

      // Backend'den boş saatleri çek
      const response = await apiClient.get(
        `/uye/Musaitlik/gun-bazli-bos-saatler/${trainerId}?${queryString}`,
      );

      console.log("✅ Backend cevabı:", response);

      if (Array.isArray(response)) {
        // Tüm slot verisini sakla
        setAllSlotData(response);

        // İzin dönemini kontrol et
        let leaveStart: Date | null = null;
        let leaveEnd: Date | null = null;

        if (selectedTrainer?.LeaveStartDate && selectedTrainer?.LeaveEndDate) {
          const leaveStartParts = selectedTrainer.LeaveStartDate.split(".");
          const leaveEndParts = selectedTrainer.LeaveEndDate.split(".");

          leaveStart = new Date(
            parseInt(leaveStartParts[2]),
            parseInt(leaveStartParts[1]) - 1,
            parseInt(leaveStartParts[0]),
          );
          leaveEnd = new Date(
            parseInt(leaveEndParts[2]),
            parseInt(leaveEndParts[1]) - 1,
            parseInt(leaveEndParts[0]),
          );

          leaveStart.setHours(0, 0, 0, 0);
          leaveEnd.setHours(0, 0, 0, 0);

          console.log("🗓️ İzin dönemi:", leaveStart, "-", leaveEnd);
        }

        // Dolu saatleri ayıkla (UI için)
        const busySlots: { date: Date; times: string[] }[] = [];

        response.forEach((dayData: any) => {
          if (dayData.Slotlar && Array.isArray(dayData.Slotlar)) {
            const dolmusSaatler = dayData.Slotlar.filter(
              (slot: any) => slot.DoluMu === true,
            ).map((slot: any) => slot.Saat);

            if (dolmusSaatler.length > 0) {
              // Tarihi parse et (dd.MM.yyyy format)
              const [gün, ay, yıl] = dayData.Tarih.split(".").map(Number);
              const date = new Date(yıl, ay - 1, gün);
              date.setHours(0, 0, 0, 0);

              // ✅ İzin dönemine denk gelip gelmediğini kontrol et
              let isInLeaveperiod = false;
              if (leaveStart && leaveEnd) {
                isInLeaveperiod = date >= leaveStart && date <= leaveEnd;
              }

              if (!isInLeaveperiod) {
                busySlots.push({
                  date,
                  times: dolmusSaatler,
                });
              } else {
                console.log(
                  `🚫 ${dayData.Tarih} izin döneminde olduğu için filtrelendi`,
                );
              }
            }
          }
        });

        console.log(
          "🔴 Antrenörün dolu saatleri (backend, izin günleri hariç):",
          busySlots,
        );
        // Eski dolu saatlerin üzerine yazma, mevcut randevularla birleştir
        setTrainerBusySlots((prevSlots) => {
          const combined = [...busySlots, ...prevSlots];
          console.log("🔗 Birleştirilmiş tüm dolu saatler:", combined);
          return combined;
        });
      }
    } catch (error) {
      console.error("❌ Boş saatler yüklenirken hata:", error);
      throw error;
    }
  };

  // Schedule güncellendiğinde state'e kaydet (otomatik istek gönderme)
  const handleScheduleChange = (schedule: LessonSchedule[]) => {
    console.log("📋 Ders programı güncellendi:", schedule);

    // ✅ İzin günleri kontrolü
    if (
      selectedTrainer &&
      selectedTrainer.LeaveStartDate &&
      selectedTrainer.LeaveEndDate
    ) {
      const leaveStart = new Date(
        parseInt(selectedTrainer.LeaveStartDate.split(".")[2]),
        parseInt(selectedTrainer.LeaveStartDate.split(".")[1]) - 1,
        parseInt(selectedTrainer.LeaveStartDate.split(".")[0]),
      );
      const leaveEnd = new Date(
        parseInt(selectedTrainer.LeaveEndDate.split(".")[2]),
        parseInt(selectedTrainer.LeaveEndDate.split(".")[1]) - 1,
        parseInt(selectedTrainer.LeaveEndDate.split(".")[0]),
      );

      // Seçilen derslerin izin günlerine denk gelip gelmediğini kontrol et
      for (const lesson of schedule) {
        const lessonDate = new Date(lesson.date);
        lessonDate.setHours(0, 0, 0, 0);
        leaveStart.setHours(0, 0, 0, 0);
        leaveEnd.setHours(0, 0, 0, 0);

        if (lessonDate >= leaveStart && lessonDate <= leaveEnd) {
          const formattedDate = `${String(lessonDate.getDate()).padStart(2, "0")}.${String(lessonDate.getMonth() + 1).padStart(2, "0")}.${lessonDate.getFullYear()}`;
          Alert.alert(
            "Antrenör İzinli",
            `Bu antrenör ${formattedDate} tarihinde izinlidir.\n\nLütfen başka bir gün seçiniz.`,
            [{ text: "Tamam", style: "cancel" }],
          );
          return; // Seçimi kabul etme
        }
      }
    }

    // 1 gün içinde max 1 saat (1 ders) kontrolü
    const lessonsByDay: { [key: string]: LessonSchedule[] } = {};

    schedule.forEach((lesson) => {
      // UTC timezone'dan etkilenmemek için: Date objesindeki local saati kul
      const date = new Date(lesson.date);
      const localYear = date.getFullYear();
      const localMonth = String(date.getMonth() + 1).padStart(2, "0");
      const localDate = String(date.getDate()).padStart(2, "0");

      const dateKey = `${localYear}-${localMonth}-${localDate}`;
      console.log(
        `📅 Lesson Date: ${lesson.date.toISOString()} → Local Key: ${dateKey}`,
      );

      if (!lessonsByDay[dateKey]) {
        lessonsByDay[dateKey] = [];
      }
      lessonsByDay[dateKey].push(lesson);
    });

    console.log("🔍 Günlere göre dersler:", lessonsByDay);

    // Aynı gün içinde birden fazla ders var mı kontrol et
    const invalidDays = Object.entries(lessonsByDay).filter(
      ([_, lessons]) => lessons.length > 1,
    );

    if (invalidDays.length > 0) {
      const invalidDateStrings = invalidDays
        .map(([dateKey, _]) => {
          const [y, m, d] = dateKey.split("-");
          return `${d}/${m}/${y}`;
        })
        .join(", ");
      Alert.alert(
        "Hata",
        `Her gün maksimum 1 saat ders seçebilirsiniz.\n\nSorun olan günler: ${invalidDateStrings}`,
        [{ text: "Tamam", style: "cancel" }],
      );
      console.warn("⚠️ Aynı günde birden fazla ders seçildi:", invalidDays);
      return; // Seçimi kabul etme
    }

    // Mevcut randevularla çakışma kontrol et
    if (selectedTrainer) {
      const privateLessons =
        useAppointmentsStore.getState().privateLessons || [];
      const trainerName = `${selectedTrainer.Ad} ${selectedTrainer.Soyad}`;
      const trainerAppointments = privateLessons.filter(
        (apt: any) => apt.trainer === trainerName,
      );

      console.log(
        "🔎 Çakışma kontrolü - Mevcut randevular:",
        trainerAppointments,
      );

      // Seçilen her dersi mevcut randevularla kontrol et
      for (const newLesson of schedule) {
        const newDate = new Date(newLesson.date);
        const newYear = newDate.getFullYear();
        const newMonth = String(newDate.getMonth() + 1).padStart(2, "0");
        const newDay = String(newDate.getDate()).padStart(2, "0");
        const newDateKey = `${newYear}-${newMonth}-${newDay}`;
        const newTime = newLesson.time;

        for (const existingLesson of trainerAppointments) {
          try {
            // existingLesson.date format: "DD Month YYYY" (tr-TR)
            const months: { [key: string]: number } = {
              Ocak: 0,
              Şubat: 1,
              Mart: 2,
              Nisan: 3,
              Mayıs: 4,
              Haziran: 5,
              Temmuz: 6,
              Ağustos: 7,
              Eylül: 8,
              Ekim: 9,
              Kasım: 10,
              Aralık: 11,
            };

            const dateParts = existingLesson.date.split(" ");
            if (dateParts.length >= 3) {
              const day = String(parseInt(dateParts[0])).padStart(2, "0");
              const monthName = dateParts[1];
              const year = dateParts[2];
              const monthIndex = months[monthName] ?? 0;
              const month = String(monthIndex + 1).padStart(2, "0");

              const existingDateKey = `${year}-${month}-${day}`;

              // existingLesson.time format: "HH:mm - HH:mm"
              const timeMatch = existingLesson.time.match(/(\d{2}):(\d{2})/);
              const existingTime = timeMatch
                ? `${timeMatch[1]}:${timeMatch[2]}`
                : null;

              console.log(
                `🔍 Kontrol: ${newDateKey} ${newTime} vs ${existingDateKey} ${existingTime} | Aynı gün: ${newDateKey === existingDateKey}, Aynı saat: ${existingTime === newTime}`,
              );

              if (newDateKey === existingDateKey && existingTime === newTime) {
                Alert.alert(
                  "Hata",
                  `Bu saat ${existingLesson.status} durumda zaten randevunuz bulunmaktadır.\n\n${existingLesson.date} ${existingTime}`,
                  [{ text: "Tamam", style: "cancel" }],
                );
                console.warn("❌ Çakışan ders bulundu:", existingLesson);
                return; // Seçimi kabul etme
              }
            }
          } catch (parseErr) {
            console.warn(
              "⚠️ Tarih parse edilemedi:",
              existingLesson.date,
              parseErr,
            );
          }
        }
      }
    }

    setLessonSchedule(schedule);
  };

  // Ders programı seçildiğinde toplu-talep oluştur (manuel onay)
  const handleScheduleConfirm = async () => {
    if (!selectedTrainer) {
      Alert.alert("Hata", "Antrenör seçilmemiş");
      return;
    }

    if (lessonSchedule.length === 0) {
      Alert.alert("Hata", "Lütfen en az bir ders seçiniz");
      return;
    }

    try {
      console.log("📤 Toplu talep oluşturuluyor...", lessonSchedule);

      // Schedule'deki her dersin için allSlotData'dan MusaitlikId bul
      const secilenSaatler = lessonSchedule.map((lesson) => {
        // Schedule'deki tarihe ve saate uygun slot verisini bul
        let musaitlikId = 0;

        allSlotData.forEach((dayData: any) => {
          if (dayData.Slotlar && Array.isArray(dayData.Slotlar)) {
            const matchingSlot = dayData.Slotlar.find(
              (slot: any) => slot.Saat === lesson.time && slot.DoluMu === false,
            );

            if (matchingSlot) {
              musaitlikId = matchingSlot.MusaitlikId;
              console.log(
                `✅ Found MusaitlikId ${musaitlikId} for ${lesson.day} at ${lesson.time}`,
              );
            }
          }
        });

        // TimeSpan formatına dönüştür (HH:mm:ss)
        const timeSpan = lesson.time + ":00"; // "09:00" -> "09:00:00"

        return {
          MusaitlikId: musaitlikId,
          BaslangicSaati: timeSpan,
        };
      });

      console.log("📨 Gönderilen veri:", {
        AntrenorId: selectedTrainer.Id,
        SecilenSaatler: secilenSaatler,
      });

      // toplu-talep-olustur endpointini çağır
      const response = await memberTrainerService.createBulkLessonRequests(
        selectedTrainer.Id,
        secilenSaatler,
      );

      if (response.success) {
        console.log("✅ Toplu talep başarıyla oluşturuldu");

        Alert.alert(
          "Başarılı",
          "Ders talebiniz antrenörünüze gönderildi. Onaylandığında 'Randevularım' ekranından görebilirsiniz.",
          [
            {
              text: "Tamam",
              onPress: async () => {
                setModalVisible(false);
                setLessonSchedule([]);
                // Tüm değerleri temizle
                setSelectedTrainer(null);
                setTrainerDetay(null);
                setNotes("");
                setAllSlotData([]);
                // Verilerin yüklenmesini bekle
                await loadAllAppointments();
              },
            },
          ],
        );
      }
    } catch (error) {
      console.error("❌ Toplu talep oluşturulurken hata:", error);
      Alert.alert(
        "Hata",
        "Ders talebiniz oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    }
  };

  const handleCreateAppointment = async () => {
    if (!selectedTrainer) {
      Alert.alert("Hata", "Lütfen bir antrenör seçiniz");
      return;
    }

    if (lessonSchedule.length === 0) {
      Alert.alert("Hata", "Lütfen ders programınızı oluşturunuz");
      return;
    }

    // Antrenörün çalışma saatlerini al
    const trainerName = `${selectedTrainer.Ad} ${selectedTrainer.Soyad}`;
    const mockWorkingHours = {
      startHour: 8,
      endHour: 20,
      workDays: [1, 2, 3, 4, 5, 6],
    };

    // Seçilen derslerin antrenör çalışma saatleri içinde olup olmadığını kontrol et
    for (const lesson of lessonSchedule) {
      const lessonHour = parseInt(lesson.time.split(":")[0]);
      const dayOfWeek = lesson.date.getDay();

      if (!mockWorkingHours.workDays.includes(dayOfWeek)) {
        Alert.alert(
          "Çalışma Saati Dışı",
          `Antrenör ${lesson.day} günleri çalışmamaktadır.`,
        );
        return;
      }

      if (
        lessonHour < mockWorkingHours.startHour ||
        lessonHour >= mockWorkingHours.endHour
      ) {
        Alert.alert(
          "Çalışma Saati Dışı",
          `${trainerName} ${mockWorkingHours.startHour}:00 - ${mockWorkingHours.endHour}:00 saatleri arasında çalışmaktadır.`,
        );
        return;
      }
    }

    // Antrenörün kota kontrolü
    if (trainerQuota.remainingHours < lessonSchedule.length) {
      Alert.alert(
        "Kota Yetersiz",
        `Antrenörün ${trainerQuota.remainingHours} saat kota hakkı vardır, ancak ${lessonSchedule.length} saat ders talep ettiniz. Lütfen ders sayısını azaltınız.`,
      );
      return;
    }

    // Üyenin aylık özel ders hakkı kontrolü
    if (monthlyLessonHours < lessonSchedule.length) {
      Alert.alert(
        "Paket Hakkı Yetersiz",
        `Paketinizde ${monthlyLessonHours} saat özel ders hakkı vardır, ancak ${lessonSchedule.length} saat ders talep ettiniz. Lütfen ders sayısını azaltınız.`,
      );
      return;
    }

    // Oluşturulacak dersler listesi
    const scheduleText = lessonSchedule
      .map(
        (s) =>
          `${s.day} ${s.date.getDate()}/${s.date.getMonth() + 1} - ${s.time}`,
      )
      .join("\n");

    Alert.alert(
      "Özel Ders Randevusu Oluştur",
      `Antrenör: ${selectedTrainer.Ad} ${selectedTrainer.Soyad}\n\nToplam ${
        lessonSchedule.length
      } ders randevusu oluşturulacak:\n\n${scheduleText}\n\nNot: ${
        notes || "Yok"
      }`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Oluştur",
          onPress: async () => {
            try {
              // Ders listesini dönüştür
              const lessonsToCreate = lessonSchedule.map((lesson) => ({
                startTime: new Date(
                  lesson.date.getFullYear(),
                  lesson.date.getMonth(),
                  lesson.date.getDate(),
                  parseInt(lesson.time.split(":")[0]),
                  parseInt(lesson.time.split(":")[1]),
                ),
                endTime: new Date(
                  lesson.date.getFullYear(),
                  lesson.date.getMonth(),
                  lesson.date.getDate(),
                  parseInt(lesson.time.split(":")[0]) + 1,
                  parseInt(lesson.time.split(":")[1]),
                ),
              }));

              // Servis fonksiyonunu çağır
              await appointmentsService.createPrivateLessonRequest(
                selectedTrainer.Id,
                lessonsToCreate,
                notes,
              );

              // Backend'den güncel verileri yükle
              await loadAllAppointments();

              Alert.alert(
                "Başarılı",
                `${lessonsToCreate.length} adet özel ders talebiniz oluşturuldu. Antrenörün onayını bekliyorsunuz.`,
                [
                  {
                    text: "Tamam",
                    onPress: () => {
                      setModalVisible(false);
                      setSelectedTrainer(null);
                    },
                  },
                ],
              );
            } catch (error: any) {
              console.error("Create appointment error:", error);
              Alert.alert("Hata", error.message || "Bir hata oluştu.");
            }
          },
        },
      ],
    );
  };

  // Belirtilen günün bir sonraki tarihini bul (bugünden itibaren)
  const getNextDayOfWeek = (dayName: string, weeksAhead: number = 0): Date => {
    const days = [
      "Pazar",
      "Pazartesi",
      "Salı",
      "Çarşamba",
      "Perşembe",
      "Cuma",
      "Cumartesi",
    ];
    const targetDay = days.indexOf(dayName);
    const today = new Date();
    const currentDay = today.getDay();

    let daysUntilTarget = targetDay - currentDay;
    if (daysUntilTarget <= 0) {
      daysUntilTarget += 7;
    }

    const resultDate = new Date(today);
    resultDate.setDate(today.getDate() + daysUntilTarget + weeksAhead * 7);
    return resultDate;
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Antrenörler"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
      >
        {/* Kalan Ders Hakkı Göstergesi */}
        <View className="bg-gradient-to-r from-[#21BBD5]/20 to-[#21BBD5]/5 border border-[#21BBD5]/40 rounded-2xl p-4 mb-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-gray-400 text-xs mb-1">
                Kalan Özel Ders Hakkınız
              </Text>
              <View className="flex-row items-baseline">
                <Text className="text-white text-3xl font-bold">
                  {monthlyLessonHours}
                </Text>
                <Text className="text-gray-400 text-lg ml-1">
                  / {totalLessonHours}
                </Text>
              </View>
              <Text className="text-gray-400 text-xs mt-2">
                Maksimum {monthlyLessonHours} ders seçebilirsiniz
              </Text>
            </View>
            <View className="bg-[#21BBD5]/20 rounded-xl p-3">
              <Ionicons name="school" size={32} color="#21BBD5" />
            </View>
          </View>
          <View className="bg-gray-700 h-2 rounded-full mt-3 overflow-hidden">
            <View
              className="bg-[#21BBD5] h-full"
              style={{
                width: `${totalLessonHours > 0 ? (monthlyLessonHours / totalLessonHours) * 100 : 0}%`,
              }}
            />
          </View>
        </View>

        {loading && (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Yükleniyor...</Text>
          </View>
        )}

        {error && (
          <View className="bg-red-900 rounded-lg p-4 mb-4">
            <Text className="text-red-200 text-center text-sm">{error}</Text>
            <TouchableOpacity
              className="bg-red-700 px-3 py-2 rounded-lg mt-2"
              onPress={loadTrainers}
            >
              <Text className="text-white text-center text-sm font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && trainers.length > 0 ? (
          <View>
            <Text className="text-white text-lg font-semibold mb-4">
              Salonumuzun Antrenörleri
            </Text>

            {trainers.map((trainer, index) => (
              <View
                key={trainer.Id || `trainer-${index}`}
                className="bg-[#3A4857] rounded-2xl p-4 mb-4 flex-row items-center"
              >
                {/* Avatar */}
                <View className="w-16 h-16 rounded-full bg-[#21BBD5] justify-center items-center mr-4">
                  {trainer.AntrenorBilgi?.Fotograf ? (
                    <Image
                      source={{ uri: trainer.AntrenorBilgi.Fotograf }}
                      style={{ width: 64, height: 64, borderRadius: 32 }}
                    />
                  ) : (
                    <Ionicons name="person" size={32} color="#2A2C38" />
                  )}
                </View>

                {/* Trainer Info */}
                <View className="flex-1">
                  <Text className="text-white text-lg font-semibold mb-1">
                    {trainer.Ad} {trainer.Soyad}
                  </Text>
                  <Text className="text-gray-400 text-sm mb-2">
                    {trainer.AntrenorBilgi?.Uzmanliklar?.join(", ") ||
                      "Genel Antrenör"}
                  </Text>
                  {trainer.Telefon && (
                    <Text className="text-cyan-400 text-sm mb-3">
                      {trainer.Telefon}
                    </Text>
                  )}
                  <TouchableOpacity
                    className="bg-[#21BBD5] px-4 py-2 rounded-lg mt-2"
                    onPress={() => handleRequestLesson(trainer)}
                  >
                    <Text className="text-white text-sm font-semibold text-center">
                      Özel Ders Talep Et
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          !loading && (
            <View className="flex items-center justify-center py-12">
              <Ionicons name="people-outline" size={80} color="#6B7280" />
              <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
                Antrenör Bulunamadı
              </Text>
              <Text className="text-gray-400 text-center text-base">
                Şu anda salonda aktif antrenör bulunmamaktadır.
              </Text>
            </View>
          )
        )}
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />

      {/* Randevu Oluşturma Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-[#2A2C38]">
          {/* Header */}
          <View className="flex-row items-center justify-between p-6 border-b border-gray-600">
            <TouchableOpacity onPress={closeModal}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-lg font-bold">
              Özel Ders Talebi
            </Text>
            <TouchableOpacity onPress={handleCreateAppointment}>
              <Text className="text-[#21BBD5] text-lg font-bold">Oluştur</Text>
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1 p-6">
            {/* Antrenör Bilgisi */}
            {selectedTrainer && (
              <View className="bg-[#3A4857] rounded-2xl p-4 mb-6">
                <Text className="text-gray-400 text-sm mb-2">Antrenör</Text>
                <Text className="text-white text-lg font-semibold">
                  {selectedTrainer.Ad} {selectedTrainer.Soyad}
                </Text>
                <Text className="text-gray-400 text-sm mt-1">
                  {selectedTrainer.AntrenorBilgi?.Uzmanliklar?.join(", ") ||
                    "Genel Antrenör"}
                </Text>
              </View>
            )}

            {/* Antrenör Kota Bilgisi */}
            {selectedTrainer && trainerDetay && (
              <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-2xl p-4 mb-6">
                <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                  Antrenörün Kalan Özel Ders Kotası
                </Text>
                <View className="flex-row items-baseline">
                  <Text className="text-white text-3xl font-bold">
                    {trainerDetay.antrenorKalanSaat}
                  </Text>
                  <Text className="text-gray-300 text-base ml-2">
                    / {trainerDetay.antrenorAylikSaatKotasi} saat
                  </Text>
                </View>
                <View className="bg-gray-700 h-2 rounded-full mt-3 overflow-hidden">
                  <View
                    className="bg-[#21BBD5] h-full"
                    style={{
                      width: `${
                        trainerDetay.antrenorAylikSaatKotasi > 0
                          ? (trainerDetay.antrenorKalanSaat /
                              trainerDetay.antrenorAylikSaatKotasi) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </View>
                <Text className="text-gray-400 text-xs mt-2">
                  Kullanılan: {trainerDetay.antrenorKullanılanSaat} saat •
                  Kalan: {trainerDetay.antrenorKalanSaat} saat
                </Text>
              </View>
            )}

            {/* Antrenör Kota Bilgisi (Fallback - Veri yüklenmediğinde) */}
            {selectedTrainer && !trainerDetay && (
              <View className="bg-[#3A4857]/50 border border-gray-600 rounded-2xl p-4 mb-6">
                <Text className="text-gray-400 text-sm font-medium mb-2">
                  Antrenörün Kalan Özel Ders Kotası
                </Text>
                <ActivityIndicator size="large" color="#21BBD5" />
              </View>
            )}

            {/* Paket Bilgisi */}
            {monthlyLessonHours > 0 ? (
              <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-2xl p-4 mb-6">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="calendar" size={20} color="#21BBD5" />
                  <Text className="text-[#21BBD5] text-base font-semibold ml-2">
                    Aylık Özel Ders Hakkınız (Toplam)
                  </Text>
                </View>
                <Text className="text-white text-2xl font-bold mb-1">
                  {monthlyLessonHours} Saat
                </Text>
                <Text className="text-gray-300 text-sm">
                  Haftada {Math.ceil(monthlyLessonHours / 4)} gün ders
                  alabilirsiniz
                </Text>
              </View>
            ) : (
              <View className="bg-red-900/30 border border-red-500/50 rounded-2xl p-4 mb-6">
                <View className="flex-row items-start">
                  <Ionicons name="alert-circle" size={20} color="#EF4444" />
                  <Text className="text-red-200 text-sm ml-2 flex-1">
                    Paketinizde özel ders hakkı bulunmamaktadır. Lütfen paket
                    yöneticinizle iletişime geçiniz.
                  </Text>
                </View>
              </View>
            )}

            {/* Aylık Ders Programı Takvimi */}
            {monthlyLessonHours > 0 && selectedTrainer && (
              <View>
                <View className="mb-4">
                  <Text className="text-gray-300 text-sm font-medium mb-2">
                    Dersleri Seçin ({lessonSchedule.length}/{monthlyLessonHours}
                    )
                  </Text>
                  <MonthlyCalendarScheduler
                    monthlyHours={monthlyLessonHours}
                    lessonsPerWeek={Math.ceil(monthlyLessonHours / 4)}
                    onScheduleChange={handleScheduleChange}
                    trainerBusySlots={trainerBusySlots}
                    trainerWorkingHours={{
                      startHour: 8,
                      endHour: 20,
                      workDays: trainerDetay?.calismaGunleri
                        ? getWorkDaysIndices(trainerDetay.calismaGunleri)
                        : [1, 2, 3, 4, 5, 6], // Fallback: Pazartesi-Cumartesi
                    }}
                    maxLessons={monthlyLessonHours}
                  />
                </View>

                {/* Seçim Özeti ve Onay Butonu */}
                {lessonSchedule.length > 0 && (
                  <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-2xl p-4 mb-4">
                    <Text className="text-[#21BBD5] text-sm font-medium mb-3">
                      ✅ {lessonSchedule.length} Ders Seçildi
                    </Text>
                    <ScrollView
                      className="mb-3 max-h-32"
                      showsVerticalScrollIndicator={false}
                    >
                      {lessonSchedule.map((lesson, idx) => (
                        <Text key={idx} className="text-gray-300 text-xs mb-1">
                          {lesson.day} {lesson.date.getDate()}/
                          {lesson.date.getMonth() + 1} - {lesson.time}
                        </Text>
                      ))}
                    </ScrollView>
                    <TouchableOpacity
                      className="bg-[#21BBD5] px-4 py-3 rounded-lg"
                      onPress={handleScheduleConfirm}
                    >
                      <Text className="text-white text-sm font-semibold text-center">
                        Dersleri Onayla ve Gönder
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* Notlar (Opsiyonel) */}
            {monthlyLessonHours > 0 && (
              <View className="mb-6">
                <Text className="text-gray-300 text-sm mb-2">
                  Notlar (Opsiyonel)
                </Text>
                <RNTextInput
                  className="text-white text-base bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568]"
                  placeholder="Antrenörünüze not bırakabilirsiniz..."
                  placeholderTextColor="#9CA3AF"
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            )}

            {/* Bilgilendirme */}
            {monthlyLessonHours > 0 && (
              <View className="bg-blue-900/30 border border-blue-500/50 rounded-xl p-4 mt-4">
                <View className="flex-row items-start">
                  <Ionicons
                    name="information-circle"
                    size={20}
                    color="#60A5FA"
                  />
                  <Text className="text-blue-200 text-sm ml-2 flex-1">
                    Bilgilendirme: Özel dersler 1 saat sürmektedir. {"\n"}
                    İlk pazartesiden itibaren 4 haftalık program
                    oluşturulacaktır. {"\n"}
                    Antrenörünüz izinli olduğu günlerde dersler otomatik olarak
                    sonraki haftaya kaydırılacaktır. {"\n"}
                    Talebiniz antrenörünüze iletilecektir. Onaylandığında
                    randevularınızı "Randevularım" ekranından görebilirsiniz.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
