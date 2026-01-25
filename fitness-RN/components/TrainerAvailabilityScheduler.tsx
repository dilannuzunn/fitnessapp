import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { trainerAvailabilityService } from "@/services/trainer/trainerAvailabilityService";

interface TimeSlotWithId {
  id?: number; // Backend'den gelen ID
  start: string;
  end: string;
}

interface DaySchedule {
  day: string;
  timeRanges: TimeSlotWithId[];
}

interface TrainerAvailabilitySchedulerProps {
  onScheduleChange: (schedule: DaySchedule[]) => void;
  workingDays?: string[]; // Antrenörün çalıştığı günler
  onDeleteSuccess?: () => void; // Silme başarılı olduğunda callback
  refreshTrigger?: number; // Modal açılıp kapandığında tetiklenecek prop
}

export default function TrainerAvailabilityScheduler({
  onScheduleChange,
  workingDays = [
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
    "Pazar",
  ],
  onDeleteSuccess,
  refreshTrigger = 0,
}: TrainerAvailabilitySchedulerProps) {
  const fullDayNames = [
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
    "Pazar",
  ];

  const [weeklySchedule, setWeeklySchedule] = useState<DaySchedule[]>(
    fullDayNames.map((day) => ({ day, timeRanges: [] })),
  );

  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [startTime, setStartTime] = useState<string>("09:00");
  const [endTime, setEndTime] = useState<string>("10:00");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Component mount edildiğinde mevcut müsaitlikleri yükle
  useEffect(() => {
    loadExistingAvailability();
  }, [refreshTrigger]);

  const timeSlots = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
    "19:00",
    "20:00",
    "21:00",
  ];

  // Toplam saat hesapla
  const calculateTotalHours = () => {
    let total = 0;
    weeklySchedule.forEach((daySchedule) => {
      daySchedule.timeRanges.forEach((range) => {
        const start = parseInt(range.start.split(":")[0]);
        const end = parseInt(range.end.split(":")[0]);
        total += end - start;
      });
    });
    return total;
  };

  const totalHours = calculateTotalHours();

  // Backend'den mevcut müsaitlikleri yükle
  const loadExistingAvailability = async () => {
    try {
      setIsLoading(true);
      const haftalikProgram =
        await trainerAvailabilityService.getWeeklyAvailability();
      let daySchedules =
        trainerAvailabilityService.convertToDaySchedule(haftalikProgram);

      // Eksik günleri ekle (backend'den gelmemiş günler)
      const loadedDays = daySchedules.map((d) => d.day.toLowerCase());
      const missingDays = fullDayNames.filter(
        (day) => !loadedDays.includes(day.toLowerCase()),
      );

      const missingSchedules = missingDays.map((day) => ({
        day,
        timeRanges: [],
      }));

      // Tüm günleri birleştir
      daySchedules = [...daySchedules, ...missingSchedules];

      // ⭐ ÖNEMLI: Mevcut state'deki local slot'ları (ID < 0) merge et
      // Backend verisi eksikse, local eklenen slot'lar korunur
      const mergedSchedules = daySchedules.map((backendDay) => {
        const currentDay = weeklySchedule.find(
          (d) => d.day.toLowerCase() === backendDay.day.toLowerCase(),
        );

        if (currentDay) {
          // Local slot'ları (ID < 0) koru, backend slot'larını ekle
          const localSlots = currentDay.timeRanges.filter(
            (r) => r.id && r.id < 0,
          );
          return {
            ...backendDay,
            timeRanges: [...backendDay.timeRanges, ...localSlots],
          };
        }
        return backendDay;
      });

      // Mevcut çalışma günlerini yükle (prop'a geçilecek)
      try {
        const calismaGunleri =
          await trainerAvailabilityService.getWorkingDays();
        if (calismaGunleri.length > 0) {
          // workingDays prop'u zaten güncellenmiş olacak parent'dan
        }
      } catch (workDaysError) {
        console.warn("Çalışma günleri yüklenemedi:", workDaysError);
      }

      setWeeklySchedule(mergedSchedules);
      onScheduleChange(mergedSchedules);
    } catch (error) {
      console.error("Müsaitlik yüklenirken hata:", error);
      // Hata durumunda default haftalık takvim kullan
      const defaultSchedule = fullDayNames.map((day) => ({
        day,
        timeRanges: [],
      }));
      setWeeklySchedule(defaultSchedule);
    } finally {
      setIsLoading(false);
    }
  };

  // Başarılı kayıt sonrası state'i temizle ama günleri koru
  const clearAddForm = () => {
    setStartTime("09:00");
    setEndTime("10:00");
    setSelectedDay(null);
  };

  // Zaman aralığı ekle
  const addTimeRange = () => {
    if (!selectedDay) {
      Alert.alert("Uyarı", "Lütfen bir gün seçin");
      return;
    }

    // Case-insensitive çalışma günü kontrolü
    const isWorkingDay = workingDays.some(
      (day) => day.toLowerCase() === selectedDay.toLowerCase(),
    );

    if (!isWorkingDay) {
      Alert.alert("Uyarı", "Bu gün çalışma gününüz değil");
      return;
    }

    const startHour = parseInt(startTime.split(":")[0]);
    const endHour = parseInt(endTime.split(":")[0]);

    if (startHour >= endHour) {
      Alert.alert("Uyarı", "Bitiş saati başlangıç saatinden sonra olmalıdır");
      return;
    }

    let hasOverlapError = false;

    const newSchedule = weeklySchedule.map((daySchedule) => {
      if (daySchedule.day === selectedDay) {
        // Çakışma kontrolü
        const hasOverlap = daySchedule.timeRanges.some((range) => {
          const rangeStart = parseInt(range.start.split(":")[0]);
          const rangeEnd = parseInt(range.end.split(":")[0]);
          return startHour < rangeEnd && endHour > rangeStart;
        });

        if (hasOverlap) {
          hasOverlapError = true;
          return daySchedule;
        }

        // Unique negative ID oluştur (local slot göstergesi)
        const newId = -(Date.now() + Math.random());

        return {
          ...daySchedule,
          timeRanges: [
            ...daySchedule.timeRanges,
            { id: newId, start: startTime, end: endTime },
          ],
        };
      }
      return daySchedule;
    });

    if (hasOverlapError) {
      Alert.alert("Uyarı", "Bu zaman aralığı mevcut bir aralıkla çakışıyor");
      return;
    }

    setWeeklySchedule(newSchedule);
    onScheduleChange(newSchedule);

    // Form reset et
    clearAddForm();
  };

  // Zaman aralığını kaldır
  const removeTimeRange = (day: string, index: number) => {
    const newSchedule = weeklySchedule.map((daySchedule) => {
      if (daySchedule.day === day) {
        return {
          ...daySchedule,
          timeRanges: daySchedule.timeRanges.filter((_, i) => i !== index),
        };
      }
      return daySchedule;
    });

    setWeeklySchedule(newSchedule);
    onScheduleChange(newSchedule);
  };

  const isDayWorkingDay = (day: string) => {
    return workingDays.some(
      (workDay) => workDay.toLowerCase() === day.toLowerCase(),
    );
  };

  // Backend'e müsaitlik takvimini kaydet
  const saveToBackend = async () => {
    try {
      setIsSaving(true);
      await trainerAvailabilityService.saveWeeklyAvailability(weeklySchedule);
      Alert.alert("Başarılı", "Müsaitlik takvimiz başarıyla kaydedildi");
    } catch (error) {
      console.error("Müsaitlik kaydedilirken hata:", error);
      Alert.alert(
        "Hata",
        "Müsaitlik takvimi kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Backend'ten müsaitlik ID'sine göre sil
  const handleDeleteSlot = async (
    id?: number,
    dayName?: string,
    startTime?: string,
    endTime?: string,
  ) => {
    if (!id) {
      Alert.alert(
        "Hata",
        "Bu müsaitlik kaydı silinemedi. Lütfen sayfayı yenileyip tekrar deneyin.",
      );
      return;
    }

    Alert.alert(
      "Silmeyi Onayla",
      `${dayName} günü ${startTime} - ${endTime} aralığını silmek istiyor musunuz?${id < 0 ? "" : " Bu saatteki randevular iptal edilecektir."}`,
      [
        {
          text: "İptal",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Sil",
          onPress: async () => {
            try {
              // ID < 0 ise local slot, state'ten direkt sil
              if (id < 0) {
                const updatedSchedule = weeklySchedule.map((day) => ({
                  ...day,
                  timeRanges: day.timeRanges.filter((range) => range.id !== id),
                }));
                setWeeklySchedule(updatedSchedule);
                onScheduleChange(updatedSchedule);

                Alert.alert("Başarılı", "Müsaitlik silindi.");
              } else {
                // ID > 0 ise backend'te var, API'ye git
                setIsLoading(true);
                const result =
                  await trainerAvailabilityService.deleteAvailability(id);

                // Yerel state'ten sil
                const updatedSchedule = weeklySchedule.map((day) => ({
                  ...day,
                  timeRanges: day.timeRanges.filter((range) => range.id !== id),
                }));
                setWeeklySchedule(updatedSchedule);
                onScheduleChange(updatedSchedule);

                Alert.alert(
                  "Başarılı",
                  `Müsaitlik silindi.${result.iptalEdilenRandevuSayisi ? `\n${result.detay}` : ""}`,
                );

                if (onDeleteSuccess) {
                  onDeleteSuccess();
                }
              }
            } catch (error: any) {
              console.error("Silme hatası:", error);

              // Backend'den gelen hata mesajını göster
              const errorMessage =
                error?.response?.data?.message ||
                error?.message ||
                "Müsaitlik silinirken bir hata oluştu.";

              Alert.alert("Hata", errorMessage);
            } finally {
              setIsLoading(false);
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  return (
    <View className="mb-6">
      {isLoading && (
        <View className="items-center justify-center py-8">
          <ActivityIndicator color="#21BBD5" size="large" />
          <Text className="text-gray-400 text-sm mt-2">
            Müsaitlik takvimi yükleniyor...
          </Text>
        </View>
      )}

      {!isLoading && (
        <>
          {/* Başlık ve İlerleme */}
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-white text-lg font-bold">
                Haftalık Müsaitlik Programı
              </Text>
              <View className="bg-[#21BBD5]/20 px-3 py-1 rounded-full">
                <Text className="text-[#21BBD5] text-sm font-semibold">
                  {totalHours} saat/hafta
                </Text>
              </View>
            </View>
            <Text className="text-gray-400 text-sm">
              Her hafta tekrar eden zaman aralıklarınızı belirleyin
            </Text>
          </View>

          {/* Zaman Aralığı Ekleme Formu */}
          <View className="bg-[#3A4857] rounded-lg p-4 mb-4">
            <Text className="text-white font-semibold mb-3">
              Yeni Zaman Aralığı Ekle
            </Text>

            {/* Gün Seçimi */}
            <Text className="text-gray-400 text-sm mb-2">Gün Seçin</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-4"
            >
              <View className="flex-row">
                {fullDayNames.map((day) => {
                  const isWorkingDay = isDayWorkingDay(day);
                  const isSelected = selectedDay === day;

                  return (
                    <TouchableOpacity
                      key={day}
                      onPress={() =>
                        isWorkingDay ? setSelectedDay(day) : null
                      }
                      disabled={!isWorkingDay}
                      className={`px-4 py-2 rounded-lg mr-2 ${
                        !isWorkingDay
                          ? "bg-[#2A2C38] border border-[#3A3D4A]"
                          : isSelected
                            ? "bg-[#21BBD5]"
                            : "bg-[#4A5568]"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          !isWorkingDay
                            ? "text-gray-600"
                            : isSelected
                              ? "text-white font-semibold"
                              : "text-gray-300"
                        }`}
                      >
                        {day}
                      </Text>
                      {!isWorkingDay && (
                        <Ionicons
                          name="close-circle"
                          size={12}
                          color="#EF4444"
                          style={{ position: "absolute", top: -4, right: -4 }}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {/* Saat Seçimi */}
            <View className="mb-4">
              {/* Başlangıç Saati */}
              <View className="mb-4">
                <Text className="text-gray-400 text-sm mb-2 font-medium">
                  Başlangıç Saati
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 16 }}
                >
                  <View className="flex-row">
                    {timeSlots.slice(0, -1).map((time) => (
                      <TouchableOpacity
                        key={time}
                        onPress={() => setStartTime(time)}
                        style={{
                          paddingHorizontal: 16,
                          paddingVertical: 8,
                          borderRadius: 8,
                          marginRight: 8,
                          backgroundColor:
                            startTime === time ? "#21BBD5" : "#4A5568",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 14,
                            color: startTime === time ? "white" : "#D1D5DB",
                            fontWeight: startTime === time ? "600" : "normal",
                          }}
                        >
                          {time}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Bitiş Saati */}
              <View>
                <Text className="text-gray-400 text-sm mb-2 font-medium">
                  Bitiş Saati
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 16 }}
                >
                  <View className="flex-row">
                    {timeSlots.slice(1).map((time) => (
                      <TouchableOpacity
                        key={time}
                        onPress={() => setEndTime(time)}
                        style={{
                          paddingHorizontal: 16,
                          paddingVertical: 8,
                          borderRadius: 8,
                          marginRight: 8,
                          backgroundColor:
                            endTime === time ? "#21BBD5" : "#4A5568",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 14,
                            color: endTime === time ? "white" : "#D1D5DB",
                            fontWeight: endTime === time ? "600" : "normal",
                          }}
                        >
                          {time}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </View>

            {/* Ekle Butonu */}
            <TouchableOpacity
              onPress={addTimeRange}
              className="bg-[#21BBD5] rounded-lg py-3 items-center"
            >
              <View className="flex-row items-center">
                <Ionicons name="add-circle-outline" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">
                  Zaman Aralığı Ekle
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Haftalık Program Özeti */}
          <View className="bg-[#3A4857] rounded-lg p-4">
            <Text className="text-white font-semibold mb-3">
              Haftalık Programınız
            </Text>

            {weeklySchedule.filter((d) => d.timeRanges.length > 0).length ===
            0 ? (
              <View className="items-center py-6">
                <Ionicons name="calendar-outline" size={40} color="#6B7280" />
                <Text className="text-gray-400 text-sm mt-2">
                  Henüz zaman aralığı eklenmedi
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {weeklySchedule.map((daySchedule) => {
                  if (daySchedule.timeRanges.length === 0) return null;

                  return (
                    <View
                      key={daySchedule.day}
                      className="mb-3 pb-3 border-b border-[#4A5568]"
                    >
                      <Text className="text-white font-medium mb-2">
                        {daySchedule.day}
                      </Text>
                      {daySchedule.timeRanges.map((range, index) => (
                        <View
                          key={index}
                          className="flex-row items-center justify-between bg-[#4A5568] rounded-lg px-3 py-2 mb-2"
                        >
                          <View className="flex-row items-center">
                            <Ionicons
                              name="time-outline"
                              size={16}
                              color="#21BBD5"
                            />
                            <Text className="text-white ml-2">
                              {range.start} - {range.end}
                            </Text>
                            <Text className="text-gray-400 text-xs ml-2">
                              (
                              {parseInt(range.end.split(":")[0]) -
                                parseInt(range.start.split(":")[0])}{" "}
                              saat)
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() =>
                              handleDeleteSlot(
                                range.id,
                                daySchedule.day,
                                range.start,
                                range.end,
                              )
                            }
                          >
                            <Ionicons
                              name="trash-outline"
                              size={18}
                              color="#EF4444"
                            />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* Bilgilendirme */}
          <View className="mt-4 bg-blue-900/30 border border-blue-500/50 rounded-lg p-3">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#60A5FA" />
              <Text className="text-blue-300 text-xs ml-2 flex-1">
                Belirlediğiniz zaman aralıkları her hafta tekrar eder. Üyeler bu
                zaman dilimlerinde size özel ders talebi gönderebilir.
              </Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
}
