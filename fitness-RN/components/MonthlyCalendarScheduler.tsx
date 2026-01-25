import React, { useState, useMemo } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

export interface LessonSchedule {
  weekNumber: number;
  day: string;
  date: Date;
  time: string;
}

interface MonthlyCalendarSchedulerProps {
  monthlyHours: number;
  lessonsPerWeek: number;
  onScheduleChange: (schedule: LessonSchedule[]) => void;
  trainerBusySlots?: { date: Date; times: string[] }[]; // Antrenörün dolu saatleri
  trainerWorkingHours?: {
    startHour: number;
    endHour: number;
    workDays: number[];
  }; // Antrenörün çalışma saatleri (0-6: Pazar-Cumartesi)
  maxLessons?: number; // Üyenin seçebileceği maksimum ders sayısı
  onFetchAvailableTimes?: (selectedDays: string[]) => Promise<void>; // Boş saatleri çekmek için callback
}

const WEEK_DAYS = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
];
const TIME_SLOTS = [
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
];

export default function MonthlyCalendarScheduler({
  monthlyHours,
  lessonsPerWeek,
  onScheduleChange,
  trainerBusySlots = [],
  trainerWorkingHours,
  maxLessons,
  onFetchAvailableTimes,
}: MonthlyCalendarSchedulerProps) {
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [selectedTimes, setSelectedTimes] = useState<{ [key: string]: string }>(
    {},
  );
  const [currentStep, setCurrentStep] = useState<"days" | "times">("days");
  const [isLoadingTimes, setIsLoadingTimes] = useState(false);

  // Bu haftanın pazartesisini bul (geçmişteki pazartesi olsa bile)
  const getThisWeekMonday = (): Date => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0=Pazar, 1=Pazartesi, ..., 6=Cumartesi

    // Pazartesi'ye gitmek için gün sayısını hesapla (Pazartesi=1)
    const daysBack = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const monday = new Date(today);
    monday.setDate(today.getDate() - daysBack);
    monday.setHours(0, 0, 0, 0);
    return monday;
  };

  // Gelecek haftanın pazartesisini bul
  const getNextWeekMonday = (): Date => {
    const thisWeekMonday = getThisWeekMonday();
    const nextWeekMonday = new Date(thisWeekMonday);
    nextWeekMonday.setDate(thisWeekMonday.getDate() + 7);
    return nextWeekMonday;
  };

  // Seçilen günlere göre gelecek haftalık takvim oluştur (sadece 1 hafta)
  const calendar = useMemo(() => {
    const startMonday = getNextWeekMonday();
    const weeks = [];

    // Sadece 1 hafta (gelecek hafta)
    const weekDays = [];

    // Seçilen günler için sadece o gün indexlerini göster
    WEEK_DAYS.forEach((dayName, dayIndex) => {
      if (selectedDays.includes(dayName)) {
        const date = new Date(startMonday);
        date.setDate(startMonday.getDate() + dayIndex);
        weekDays.push({
          date,
          dayName,
          weekNumber: 1,
        });
      }
    });

    if (weekDays.length > 0) {
      weeks.push(weekDays);
    }

    return weeks;
  }, [selectedDays]);

  const isDayAvailable = (dayName: string): boolean => {
    if (!trainerWorkingHours) return true;
    // Pazar=0, Pazartesi=1, ..., Cumartesi=6
    const dayIndex = WEEK_DAYS.indexOf(dayName);
    return trainerWorkingHours.workDays.includes(dayIndex);
  };

  const toggleDay = (dayName: string) => {
    if (!isDayAvailable(dayName)) return;

    if (selectedDays.includes(dayName)) {
      setSelectedDays(selectedDays.filter((d) => d !== dayName));
      const newTimes = { ...selectedTimes };
      delete newTimes[dayName];
      setSelectedTimes(newTimes);
    } else {
      const maxSelectableDays =
        maxLessons !== undefined
          ? Math.min(lessonsPerWeek, maxLessons)
          : lessonsPerWeek;
      if (selectedDays.length < maxSelectableDays) {
        setSelectedDays([...selectedDays, dayName]);
      }
    }
  };

  const selectTime = (day: string, time: string) => {
    setSelectedTimes({ ...selectedTimes, [day]: time });
  };

  const isTimeAvailable = (date: Date, time: string): boolean => {
    // Antrenörün çalışma saatleri kontrol et
    if (trainerWorkingHours) {
      const dayOfWeek = date.getDay();
      const hour = parseInt(time.split(":")[0]);

      // Çalışma gününde mi kontrol et
      if (!trainerWorkingHours.workDays.includes(dayOfWeek)) {
        return false;
      }

      // Çalışma saatlerinde mi kontrol et
      if (
        hour < trainerWorkingHours.startHour ||
        hour >= trainerWorkingHours.endHour
      ) {
        return false;
      }
    }

    // Antrenörün dolu saatleri kontrol et
    // Tarih karşılaştırması: Hem slot date'i hem de compare date'i YYYY-MM-DD formatına çevir (timezone fark etmez)
    const dateStr = date.toISOString().split("T")[0]; // YYYY-MM-DD
    const busySlot = trainerBusySlots.find((slot) => {
      const slotDateStr = slot.date.toISOString().split("T")[0]; // YYYY-MM-DD
      console.log(
        `🔍 Tarih Karşılaştırması: slotDate="${slotDateStr}" vs checkDate="${dateStr}"`,
      );
      return slotDateStr === dateStr;
    });

    if (busySlot && busySlot.times.includes(time)) {
      console.log(`❌ Saat DOLU: ${busySlot.date} ${time}`);
      return false;
    }
    return true;
  };

  const handleConfirm = async () => {
    if (currentStep === "days") {
      if (selectedDays.length > 0) {
        // Seçilen günlere göre boş saatleri çek
        if (onFetchAvailableTimes) {
          setIsLoadingTimes(true);
          try {
            await onFetchAvailableTimes(selectedDays);
            setCurrentStep("times");
          } catch (error) {
            console.error("Boş saatler yüklenirken hata:", error);
            // Hata olsa da adıma git (fallback)
            setCurrentStep("times");
          } finally {
            setIsLoadingTimes(false);
          }
        } else {
          setCurrentStep("times");
        }
      }
    } else {
      // Schedule oluştur
      const schedule: LessonSchedule[] = [];
      calendar.forEach((week) => {
        week.forEach((day) => {
          if (
            selectedDays.includes(day.dayName) &&
            selectedTimes[day.dayName]
          ) {
            schedule.push({
              weekNumber: day.weekNumber,
              day: day.dayName,
              date: day.date,
              time: selectedTimes[day.dayName],
            });
          }
        });
      });
      onScheduleChange(schedule);
    }
  };

  const canProceed = () => {
    if (currentStep === "days") {
      return selectedDays.length > 0; // En az 1 gün seçilmişse yeterli
    } else {
      // En az bir gün için saat seçilmişse yeterli (tüm günler için değil)
      return Object.values(selectedTimes).some((time) => time);
    }
  };

  return (
    <View className="mb-6">
      <Text className="text-white text-lg font-semibold mb-2">
        Ders Programınız
      </Text>
      <Text className="text-gray-400 text-sm mb-4">
        {monthlyHours} saatlik paketiniz için haftada {lessonsPerWeek} ders
        alacaksınız
      </Text>

      {/* Progress Indicator */}
      <View className="flex-row items-center mb-6">
        <View className="flex-1 flex-row items-center">
          <View
            className={`w-8 h-8 rounded-full items-center justify-center ${
              currentStep === "days" ? "bg-[#21BBD5]" : "bg-green-500"
            }`}
          >
            <Text className="text-white font-bold">1</Text>
          </View>
          <View
            className={`flex-1 h-1 ${
              currentStep === "times" ? "bg-[#21BBD5]" : "bg-gray-600"
            }`}
          />
        </View>
        <View
          className={`w-8 h-8 rounded-full items-center justify-center ${
            currentStep === "times" ? "bg-[#21BBD5]" : "bg-gray-600"
          }`}
        >
          <Text className="text-white font-bold">2</Text>
        </View>
      </View>

      {currentStep === "days" ? (
        <>
          <Text className="text-white text-base font-semibold mb-3">
            Adım 1: En Az 1 Gün Seçin (Önerilen: {lessonsPerWeek} Gün)
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {WEEK_DAYS.map((day) => {
              const isSelected = selectedDays.includes(day);
              const isDayWorking = isDayAvailable(day);
              const isDisabled =
                !isDayWorking ||
                (!isSelected && selectedDays.length >= lessonsPerWeek);

              return (
                <TouchableOpacity
                  key={day}
                  onPress={() => !isDisabled && toggleDay(day)}
                  disabled={isDisabled}
                  className={`px-4 py-3 rounded-lg ${
                    isSelected
                      ? "bg-[#21BBD5]"
                      : isDisabled
                        ? "bg-gray-700 opacity-50"
                        : "bg-[#3A4857] border border-gray-600"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      isSelected
                        ? "text-white"
                        : isDisabled
                          ? "text-gray-500 line-through"
                          : "text-gray-300"
                    }`}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 1 Haftalık Takvim Önizleme */}
          {selectedDays.length > 0 && (
            <View className="bg-gradient-to-br from-[#21BBD5]/10 to-[#3A4857] rounded-2xl p-5 mb-4 border border-[#21BBD5]/30">
              <View className="flex-row items-center mb-4">
                <View className="w-10 h-10 rounded-full bg-[#21BBD5] items-center justify-center mr-3">
                  <Ionicons name="calendar-outline" size={20} color="white" />
                </View>
                <View className="flex-1">
                  <Text className="text-white text-base font-bold">
                    Haftalık Program Önizlemesi
                  </Text>
                  <Text className="text-gray-400 text-xs mt-1">
                    Toplam {selectedDays.length} ders
                  </Text>
                </View>
              </View>

              {calendar.map((week, weekIndex) => (
                <View key={weekIndex} className="mb-4">
                  {/* Hafta Başlığı */}
                  <View className="flex-row items-center mb-3">
                    <View className="w-6 h-6 rounded-full bg-[#21BBD5]/30 items-center justify-center mr-2">
                      <Text className="text-[#21BBD5] text-xs font-bold">
                        {weekIndex + 1}
                      </Text>
                    </View>
                    <Text className="text-gray-300 text-sm font-semibold">
                      Bu Hafta
                    </Text>
                    <View className="flex-1 h-px bg-gray-600 ml-3" />
                  </View>

                  {/* Günler Grid */}
                  <View className="flex-row flex-wrap gap-2">
                    {week.map((day) => {
                      const isLessonDay = selectedDays.includes(day.dayName);
                      if (!isLessonDay) return null;

                      const monthNames = [
                        "Ocak",
                        "Şubat",
                        "Mart",
                        "Nisan",
                        "Mayıs",
                        "Haziran",
                        "Temmuz",
                        "Ağustos",
                        "Eylül",
                        "Ekim",
                        "Kasım",
                        "Aralık",
                      ];

                      return (
                        <View
                          key={day.date.toISOString()}
                          className="bg-[#21BBD5]/20 border-2 border-[#21BBD5] rounded-xl p-3 flex-1 min-w-[100px]"
                        >
                          <View className="flex-row items-center justify-between mb-2">
                            <View className="bg-[#21BBD5] px-2 py-1 rounded-md">
                              <Text className="text-white text-[10px] font-bold">
                                {day.dayName.substring(0, 3).toUpperCase()}
                              </Text>
                            </View>
                            <Ionicons
                              name="checkmark-circle"
                              size={16}
                              color="#21BBD5"
                            />
                          </View>
                          <Text className="text-white text-sm font-semibold">
                            {day.date.getDate()}{" "}
                            {monthNames[day.date.getMonth()]}{" "}
                            {day.date.getFullYear()}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          )}
        </>
      ) : (
        <>
          <Text className="text-white text-base font-semibold mb-3">
            Adım 2: Her Gün İçin Ders Saati Seçin
          </Text>
          <Text className="text-gray-400 text-xs mb-4">
            {trainerWorkingHours &&
              `Çalışma saatleri: ${trainerWorkingHours.startHour}:00 - ${trainerWorkingHours.endHour}:00`}
          </Text>

          <ScrollView className="max-h-96">
            {selectedDays.map((day) => {
              const hasTimeSelected = !!selectedTimes[day];

              return (
                <View
                  key={day}
                  className={`mb-6 ${hasTimeSelected ? "opacity-70" : ""}`}
                >
                  <View className="flex-row items-center mb-3">
                    <Ionicons name="calendar" size={16} color="#21BBD5" />
                    <Text
                      className={`font-semibold ml-2 ${hasTimeSelected ? "text-gray-400" : "text-white"}`}
                    >
                      {day}
                    </Text>
                    {selectedTimes[day] && (
                      <View className="flex-row items-center ml-auto gap-2">
                        <Text className="text-[#21BBD5] text-sm font-bold">
                          ✓ {selectedTimes[day]}
                        </Text>
                        <TouchableOpacity
                          onPress={() => {
                            const newTimes = { ...selectedTimes };
                            delete newTimes[day];
                            setSelectedTimes(newTimes);
                          }}
                          className="bg-[#21BBD5]/20 px-2 py-1 rounded"
                        >
                          <Text className="text-[#21BBD5] text-xs font-bold">
                            DEĞİŞTİR
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>

                  {!hasTimeSelected ? (
                    <View className="flex-row flex-wrap gap-2">
                      {TIME_SLOTS.map((time) => {
                        const isSelected = selectedTimes[day] === time;
                        // İlk haftanın bu günü için kontrol et (mock)
                        const firstWeekDay = calendar[0].find(
                          (d) => d.dayName === day,
                        );
                        const isAvailable = firstWeekDay
                          ? isTimeAvailable(firstWeekDay.date, time)
                          : true;

                        return (
                          <TouchableOpacity
                            key={time}
                            onPress={() => isAvailable && selectTime(day, time)}
                            disabled={!isAvailable}
                            className={`px-4 py-2 rounded-lg ${
                              isSelected
                                ? "bg-[#21BBD5]"
                                : !isAvailable
                                  ? "bg-red-900/30 border border-red-500/50"
                                  : "bg-[#3A4857] border border-gray-600"
                            }`}
                          >
                            <Text
                              className={`text-sm ${
                                isSelected
                                  ? "text-white font-bold"
                                  : !isAvailable
                                    ? "text-red-400 line-through"
                                    : "text-gray-300"
                              }`}
                            >
                              {time}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ) : (
                    <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-lg p-3">
                      <Text className="text-[#21BBD5] text-sm text-center font-semibold">
                        Bu gün için saat zaten seçilmiştir
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          {/* Özet */}
          {selectedDays.every((day) => selectedTimes[day]) && (
            <View className="bg-green-900/30 border border-green-500/50 rounded-xl p-4 mt-4">
              <View className="flex-row items-start">
                <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
                <View className="flex-1 ml-3">
                  <Text className="text-green-200 text-sm font-semibold mb-2">
                    Program Özeti
                  </Text>
                  {selectedDays.map((day) => (
                    <Text key={day} className="text-green-200 text-xs mb-1">
                      • {day} günleri saat {selectedTimes[day]}
                    </Text>
                  ))}
                  <Text className="text-green-200 text-xs mt-2">
                    Toplam {calendar.length * selectedDays.length} ders (
                    {monthlyHours} saat)
                  </Text>
                </View>
              </View>
            </View>
          )}
        </>
      )}

      {/* Action Buttons */}
      <View className="flex-row gap-3 mt-6">
        {currentStep === "times" && (
          <TouchableOpacity
            onPress={() => setCurrentStep("days")}
            className="flex-1 bg-gray-600 py-3 rounded-xl"
          >
            <Text className="text-white text-center font-semibold">Geri</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={handleConfirm}
          disabled={!canProceed() || isLoadingTimes}
          className={`flex-1 py-3 rounded-xl flex-row items-center justify-center ${
            canProceed() && !isLoadingTimes
              ? "bg-[#21BBD5]"
              : "bg-gray-600 opacity-50"
          }`}
        >
          {isLoadingTimes ? (
            <>
              <ActivityIndicator
                color="white"
                size="small"
                style={{ marginRight: 8 }}
              />
              <Text className="text-white text-center font-semibold">
                Yükleniyor...
              </Text>
            </>
          ) : (
            <Text className="text-white text-center font-semibold">
              {currentStep === "days" ? "Devam Et" : "Onayla"}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Bilgilendirme */}
      <View className="bg-blue-900/30 border border-blue-500/50 rounded-xl p-3 mt-4">
        <View className="flex-row items-start">
          <Ionicons name="information-circle" size={16} color="#60A5FA" />
          <Text className="text-blue-200 text-xs ml-2 flex-1">
            {currentStep === "days"
              ? `En az ${Math.min(1, lessonsPerWeek)} gün seçebilirsiniz. Gelecek haftadan başlayacak.`
              : "Antrenörün dolu olduğu saatler kırmızı ile gösterilmiştir."}
          </Text>
        </View>
      </View>
    </View>
  );
}
