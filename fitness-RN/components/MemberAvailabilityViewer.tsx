import React, { useState } from "react";
import { View, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface TimeSlot {
  day: string;
  date: Date;
  time: string;
  available: boolean;
}

interface MemberAvailabilityViewerProps {
  trainerAvailableSlots: TimeSlot[]; // Antrenörün müsait olduğu slotlar
  onSelectSlots: (selectedSlots: TimeSlot[]) => void;
  maxSelections?: number; // Maksimum seçim sayısı (paket hakkına göre)
}

export default function MemberAvailabilityViewer({
  trainerAvailableSlots,
  onSelectSlots,
  maxSelections = 8,
}: MemberAvailabilityViewerProps) {
  const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>([]);
  const [currentWeek, setCurrentWeek] = useState(0);

  const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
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
  ];

  // Haftalık takvim oluştur
  const getWeekDates = (weekOffset: number = 0) => {
    const today = new Date();
    const currentDay = today.getDay();
    const monday = new Date(today);
    monday.setDate(
      today.getDate() - (currentDay === 0 ? 6 : currentDay - 1) + weekOffset * 7
    );

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      weekDates.push(date);
    }
    return weekDates;
  };

  const weekDates = getWeekDates(currentWeek);

  const isSlotAvailable = (date: Date, time: string) => {
    return trainerAvailableSlots.some(
      (s) =>
        s.date.toDateString() === date.toDateString() &&
        s.time === time &&
        s.available
    );
  };

  const isSlotSelected = (date: Date, time: string) => {
    return selectedSlots.some(
      (s) => s.date.toDateString() === date.toDateString() && s.time === time
    );
  };

  const toggleSlot = (day: string, date: Date, time: string) => {
    // Müsait değilse seçim yapılamaz
    if (!isSlotAvailable(date, time)) {
      return;
    }

    const slotKey = `${date.toDateString()}-${time}`;
    const existingSlot = selectedSlots.find(
      (s) => `${s.date.toDateString()}-${s.time}` === slotKey
    );

    if (existingSlot) {
      // Slot'u kaldır
      const newSlots = selectedSlots.filter(
        (s) => `${s.date.toDateString()}-${s.time}` !== slotKey
      );
      setSelectedSlots(newSlots);
      onSelectSlots(newSlots);
    } else {
      // Maksimum seçim kontrolü
      if (selectedSlots.length >= maxSelections) {
        Alert.alert(
          "Limit Aşıldı",
          `Paketiniz gereği maksimum ${maxSelections} ders seçebilirsiniz.`
        );
        return;
      }

      // Yeni slot ekle
      const newSlot: TimeSlot = {
        day,
        date,
        time,
        available: true,
      };
      const newSlots = [...selectedSlots, newSlot];
      setSelectedSlots(newSlots);
      onSelectSlots(newSlots);
    }
  };

  return (
    <View className="mb-6">
      {/* Başlık ve İlerleme */}
      <View className="mb-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-white text-lg font-bold">Ders Seçimi</Text>
          <View className="bg-[#21BBD5]/20 px-3 py-1 rounded-full">
            <Text className="text-[#21BBD5] text-sm font-semibold">
              {selectedSlots.length} / {maxSelections} ders
            </Text>
          </View>
        </View>
        <Text className="text-gray-400 text-sm">
          Mavi alanlar antrenörün müsait olduğu saatlerdir
        </Text>

        {/* İlerleme Çubuğu */}
        <View className="mt-3 h-2 bg-[#3A4857] rounded-full overflow-hidden">
          <View
            className="h-full bg-[#21BBD5]"
            style={{
              width: `${(selectedSlots.length / maxSelections) * 100}%`,
            }}
          />
        </View>
      </View>

      {/* Hafta Navigasyonu */}
      <View className="flex-row items-center justify-between mb-4">
        <TouchableOpacity
          className="bg-[#3A4857] px-4 py-2 rounded-lg flex-row items-center"
          onPress={() => setCurrentWeek(Math.max(0, currentWeek - 1))}
          disabled={currentWeek === 0}
        >
          <Ionicons
            name="chevron-back"
            size={16}
            color={currentWeek === 0 ? "#6B7280" : "white"}
          />
          <Text
            className={`ml-1 text-sm ${
              currentWeek === 0 ? "text-gray-500" : "text-white"
            }`}
          >
            Önceki
          </Text>
        </TouchableOpacity>

        <Text className="text-white font-medium">
          {currentWeek === 0
            ? "Bu Hafta"
            : currentWeek === 1
            ? "Gelecek Hafta"
            : `${currentWeek} Hafta Sonra`}
        </Text>

        <TouchableOpacity
          className="bg-[#3A4857] px-4 py-2 rounded-lg flex-row items-center"
          onPress={() => setCurrentWeek(currentWeek + 1)}
          disabled={currentWeek >= 3}
        >
          <Text
            className={`mr-1 text-sm ${
              currentWeek >= 3 ? "text-gray-500" : "text-white"
            }`}
          >
            Sonraki
          </Text>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={currentWeek >= 3 ? "#6B7280" : "white"}
          />
        </TouchableOpacity>
      </View>

      {/* Takvim Grid */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {/* Gün Başlıkları */}
          <View className="flex-row mb-2">
            <View className="w-16" />
            {weekDates.map((date, idx) => (
              <View key={idx} className="w-20 items-center mx-1">
                <Text className="text-gray-400 text-xs mb-1">{days[idx]}</Text>
                <Text className="text-white font-semibold">
                  {date.getDate()}/{date.getMonth() + 1}
                </Text>
              </View>
            ))}
          </View>

          {/* Saat Slotları */}
          <ScrollView showsVerticalScrollIndicator={false}>
            {timeSlots.map((time) => (
              <View key={time} className="flex-row mb-2">
                <View className="w-16 justify-center">
                  <Text className="text-gray-400 text-xs">{time}</Text>
                </View>
                {weekDates.map((date, dayIdx) => {
                  const available = isSlotAvailable(date, time);
                  const selected = isSlotSelected(date, time);

                  return (
                    <TouchableOpacity
                      key={dayIdx}
                      className={`w-20 h-12 mx-1 rounded-lg justify-center items-center border ${
                        selected
                          ? "bg-[#10B981] border-[#10B981]"
                          : available
                          ? "bg-[#21BBD5]/30 border-[#21BBD5]"
                          : "bg-[#2A2C38] border-[#4A5568]"
                      }`}
                      onPress={() => toggleSlot(days[dayIdx], date, time)}
                      disabled={!available}
                    >
                      {selected && (
                        <Ionicons name="checkmark" size={20} color="white" />
                      )}
                      {!available && (
                        <Ionicons name="close" size={16} color="#6B7280" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Seçili Slotlar Özeti */}
      {selectedSlots.length > 0 && (
        <View className="mt-4 bg-[#3A4857] rounded-lg p-4">
          <Text className="text-white font-semibold mb-2">
            Seçtiğiniz Dersler ({selectedSlots.length})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row"
          >
            {selectedSlots.map((slot, idx) => (
              <View
                key={idx}
                className="bg-[#10B981]/20 border border-[#10B981] rounded-lg px-3 py-2 mr-2"
              >
                <Text className="text-[#10B981] text-xs font-medium">
                  {slot.day} {slot.date.getDate()}/{slot.date.getMonth() + 1} •{" "}
                  {slot.time}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Legend */}
      <View className="mt-4 flex-row items-center justify-center gap-4">
        <View className="flex-row items-center">
          <View className="w-4 h-4 bg-[#21BBD5]/30 border border-[#21BBD5] rounded mr-2" />
          <Text className="text-gray-400 text-xs">Müsait</Text>
        </View>
        <View className="flex-row items-center">
          <View className="w-4 h-4 bg-[#10B981] rounded mr-2" />
          <Text className="text-gray-400 text-xs">Seçili</Text>
        </View>
        <View className="flex-row items-center">
          <View className="w-4 h-4 bg-[#2A2C38] border border-[#4A5568] rounded mr-2" />
          <Text className="text-gray-400 text-xs">Dolu</Text>
        </View>
      </View>
    </View>
  );
}
