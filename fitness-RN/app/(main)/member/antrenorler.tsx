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
  const [monthlyLessonHours, setMonthlyLessonHours] = useState(16); // MOCK: 16 saat
  const [usedLessonHours, setUsedLessonHours] = useState(0); // Bu ayda kullanılan saatler
  const [lessonSchedule, setLessonSchedule] = useState<LessonSchedule[]>([]);
  const [trainerBusySlots, setTrainerBusySlots] = useState<
    { date: Date; times: string[] }[]
  >([]);
  const [trainerAvailableSlots, setTrainerAvailableSlots] = useState<
    Array<{
      GunAdi: string;
      Tarih: string;
      Slotlar: Array<{
        MusaitlikId: number;
        Baslangic: string;
        Bitis: string;
        DoluMu: boolean;
      }>;
    }>
  >([]);
  const [trainerRemainingQuota, setTrainerRemainingQuota] = useState(16);
  const [trainerWorkingDays, setTrainerWorkingDays] = useState<string[]>([
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
  ]);
  const appointments = useAppointmentsStore((state) => state.privateLessons);

  // MOCK: Antrenörün kalan özel ders kotası (admin tarafından belirlenir)
  const [trainerQuota] = useState({
    totalHours: 16,
    usedHours: 6,
    remainingHours: 10,
  });

  useEffect(() => {
    loadTrainers();
  }, []);

  // Bu ayın özel ders saatlerini hesapla
  const calculateMonthlyUsedHours = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    let used = 0;
    if (appointments && appointments.length > 0) {
      appointments.forEach((appointment) => {
        try {
          // PrivateLessonAppointment'ın date alanı "2026-01-24" formatında olabilir
          let appointmentDate: Date | null = null;

          if (appointment.date) {
            appointmentDate = new Date(appointment.date);
          } else if ((appointment as any).BaslangicZamani) {
            appointmentDate = new Date((appointment as any).BaslangicZamani);
          } else if ((appointment as any).tarih) {
            appointmentDate = new Date((appointment as any).tarih);
          }

          if (
            appointmentDate &&
            !isNaN(appointmentDate.getTime()) &&
            appointmentDate.getMonth() === currentMonth &&
            appointmentDate.getFullYear() === currentYear
          ) {
            // Her ders 1 saat olarak sayıl
            used += 1;
          }
        } catch (e) {
          console.error("Randevu tarihi parse hatası:", e, appointment);
        }
      });
    }
    setUsedLessonHours(used);
  };

  useEffect(() => {
    calculateMonthlyUsedHours();
  }, [appointments]);

  const loadTrainers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await memberTrainerService.getAllTrainers();
      setTrainers(data);

      // Üyenin paket bilgisini al
      try {
        const packageInfo = await abonelikDetaylariService.getAbonelikDetay();
        setMonthlyLessonHours(packageInfo.monthlyPrivateLessonHours || 0);
        console.log(
          "Aylık özel ders saati:",
          packageInfo.monthlyPrivateLessonHours,
        );
      } catch (pkgErr) {
        console.error("Paket bilgisi yüklenirken hata:", pkgErr);
        setMonthlyLessonHours(0);
      }

      // Tüm randevuları yükle
      await loadAllAppointments();
    } catch (err: any) {
      console.error("Error loading trainers:", err);
      setError("Antrenörler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestLesson = async (trainer: MemberTrainerResponse) => {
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

    // Antrenörün müsait saatleri ve kalan kotasını yükle
    try {
      const availability = await memberTrainerService.getTrainerAvailability(
        trainer.Id,
      );
      console.log("Trainer availability:", availability);

      setTrainerAvailableSlots(availability.availableSlots);
      setTrainerRemainingQuota(availability.remainingQuota);

      if (
        availability.availableSlots &&
        availability.availableSlots.length > 0
      ) {
        // Benzersiz çalışma günlerini bul
        const uniqueWorkingDays = Array.from(
          new Set(availability.availableSlots.map((s) => s.GunAdi)),
        );
        setTrainerWorkingDays(uniqueWorkingDays);

        // Dolu saatleri hesapla: tüm mögliche saatler - müsait saatler
        // Her gün için tüm saatleri (8:00-20:00) hesapla, müsaitlerini çıkar
        const busySlots: { date: Date; times: string[] }[] = [];

        // Müsait slotlardan tarih ve saatleri çıkar
        const availableTimesByDate = new Map<string, Set<string>>();

        availability.availableSlots.forEach((daySlot) => {
          const dateStr = daySlot.Tarih; // "25.01.2026" formatı
          const availableTimes = new Set<string>();

          daySlot.Slotlar.forEach((slot) => {
            if (!slot.DoluMu) {
              // Başlangıç saatini al (format: "09:00:00" → "09:00")
              const startTime =
                typeof slot.Baslangic === "string"
                  ? slot.Baslangic.substring(0, 5)
                  : slot.Baslangic;
              availableTimes.add(startTime);
            }
          });

          availableTimesByDate.set(dateStr, availableTimes);
        });

        console.log("Available times by date:", availableTimesByDate);
        setTrainerBusySlots(busySlots);
      } else {
        // Veri yok - fallback
        setTrainerWorkingDays([
          "Pazartesi",
          "Salı",
          "Çarşamba",
          "Perşembe",
          "Cuma",
          "Cumartesi",
        ]);
        setTrainerBusySlots([]);
      }
    } catch (err) {
      console.error("Availability yüklenirken hata:", err);
      // FALLBACK: Varsayılan çalışma günleri kullan
      setTrainerAvailableSlots([]);
      setTrainerRemainingQuota(16);
      setTrainerWorkingDays([
        "Pazartesi",
        "Salı",
        "Çarşamba",
        "Perşembe",
        "Cuma",
        "Cumartesi",
      ]);
      setTrainerBusySlots([]);
      console.log("Fallback veriler kullanılıyor");
    }
  };

  // Gün adından day of week numarasına dönüştür
  const getDayOfWeekNumber = (dayName: string): number => {
    const days: { [key: string]: number } = {
      Pazartesi: 1,
      Salı: 2,
      Çarşamba: 3,
      Perşembe: 4,
      Cuma: 5,
      Cumartesi: 6,
      Pazar: 0,
    };
    return days[dayName] || 1;
  };

  // MOCK TEST: Paket hakkı varmış gibi test et
  const handleTestModal = (trainer: MemberTrainerResponse) => {
    setSelectedTrainer(trainer);
    setModalVisible(true);
    setLessonDate("");
    setStartTime("");
    setEndTime("");
    setNotes("");
    setLessonSchedule([]);

    // MOCK: 16 saatlik paket hakkı var gibi davran
    setMonthlyLessonHours(16);

    // MOCK: Antrenörün dolu saatleri
    const mockBusySlots = [
      {
        date: getNextMonday(0),
        times: ["10:00", "14:00", "16:00"],
      },
      {
        date: getNextMonday(2),
        times: ["09:00", "11:00", "15:00"],
      },
      {
        date: getNextMonday(7), // İkinci hafta pazartesi
        times: ["13:00", "17:00"],
      },
    ];
    setTrainerBusySlots(mockBusySlots);
  };

  // Yardımcı fonksiyon: İlk pazartesiden itibaren gün ekle
  const getNextMonday = (daysToAdd: number = 0): Date => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilMonday =
      dayOfWeek === 0 ? 1 : dayOfWeek === 1 ? 7 : 8 - dayOfWeek;
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + daysUntilMonday + daysToAdd);
    nextMonday.setHours(0, 0, 0, 0);
    return nextMonday;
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
                  {monthlyLessonHours - usedLessonHours}
                </Text>
                <Text className="text-gray-400 text-lg ml-1">
                  / {monthlyLessonHours}
                </Text>
              </View>
              <Text className="text-gray-400 text-xs mt-2">
                Kullanılan: {usedLessonHours} saat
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
                width:
                  monthlyLessonHours > 0
                    ? `${(usedLessonHours / monthlyLessonHours) * 100}%`
                    : "0%",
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

                  {/* MOCK TEST BUTONU */}
                  <TouchableOpacity
                    className="bg-purple-600 px-4 py-2 rounded-lg mt-2"
                    onPress={() => handleTestModal(trainer)}
                  >
                    <Text className="text-white text-xs font-semibold text-center">
                      🧪 Test: 16 Saatlik Paket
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
            <TouchableOpacity onPress={() => setModalVisible(false)}>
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
            {selectedTrainer && (
              <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-2xl p-4 mb-6">
                <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                  Antrenörün Kalan Özel Ders Kotası
                </Text>
                <View className="flex-row items-baseline">
                  <Text className="text-white text-3xl font-bold">
                    {trainerRemainingQuota}
                  </Text>
                  <Text className="text-gray-300 text-base ml-2">saat</Text>
                </View>
                <Text className="text-gray-400 text-xs mt-2">
                  Müsaitlik durumundan alınan bilgi
                </Text>
              </View>
            )}

            {/* Paket Bilgisi */}
            {monthlyLessonHours > 0 ? (
              <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-2xl p-4 mb-6">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="calendar" size={20} color="#21BBD5" />
                  <Text className="text-[#21BBD5] text-base font-semibold ml-2">
                    Aylık Özel Ders Hakkınız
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
            {monthlyLessonHours > 0 &&
              selectedTrainer &&
              trainerWorkingDays.length > 0 && (
                <MonthlyCalendarScheduler
                  monthlyHours={monthlyLessonHours}
                  lessonsPerWeek={2}
                  onScheduleChange={setLessonSchedule}
                  trainerBusySlots={trainerBusySlots}
                  trainerWorkingHours={{
                    startHour: 8,
                    endHour: 20,
                    workDays: trainerWorkingDays.map(getDayOfWeekNumber),
                  }}
                  maxLessons={monthlyLessonHours}
                />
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
