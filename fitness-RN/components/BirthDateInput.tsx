import React, { useState, useCallback } from "react";
import { View, TouchableOpacity, Platform } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";

interface BirthDateInputProps {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
  placeholder?: string;
}

export default function BirthDateInput({
  value,
  onChangeText,
  label = "Doğum Tarihi",
  placeholder = "GG.AA.YYYY",
}: BirthDateInputProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    value ? parseDate(value) : new Date(Date.UTC(2000, 0, 1)),
  );

  function parseDate(dateString: string): Date {
    if (!dateString) return new Date(2000, 0, 1);
    const parts = dateString.split(".");
    if (parts.length === 3) {
      const [day, month, year] = parts.map((p) => parseInt(p));
      // Local timezone'da tarih oluştur (UTC değil)
      return new Date(year, month - 1, day);
    }
    return new Date(2000, 0, 1);
  }

  function formatDateToString(date: Date): string {
    // Local timezone tarihini al
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  }

  const handleDateChange = useCallback(
    (event: any, date?: Date) => {
      if (Platform.OS === "android") {
        setShowDatePicker(false);
        if (date) {
          setSelectedDate(date);
          const formattedDate = formatDateToString(date);
          onChangeText(formattedDate);
        }
      } else if (Platform.OS === "ios" && date) {
        // iOS'ta sadece seçili tarihi güncelle, picker'ı kapatma
        setSelectedDate(date);
      }
    },
    [onChangeText],
  );

  const handleOpenDatePicker = useCallback(() => {
    setShowDatePicker(true);
  }, []);

  const handleCloseDatePicker = useCallback(() => {
    setShowDatePicker(false);
  }, []);

  const handleConfirmDate = useCallback(() => {
    // iOS'ta "Tamam" butonuna basıldığında tarihi kaydet ve picker'ı kapat
    const formattedDate = formatDateToString(selectedDate);
    onChangeText(formattedDate);
    setShowDatePicker(false);
  }, [selectedDate, onChangeText]);

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-white text-base font-medium mb-2">{label}</Text>
      )}
      <TouchableOpacity
        className="flex-row items-center bg-[#3A4857] px-4 py-3 rounded-xl border border-[#4A4D5A]"
        onPress={handleOpenDatePicker}
      >
        <Ionicons name="calendar-outline" size={20} color="#21BBD5" />
        <Text
          className={`ml-3 flex-1 text-base ${
            value ? "text-white" : "text-gray-400"
          }`}
        >
          {value || placeholder}
        </Text>
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      </TouchableOpacity>

      {showDatePicker && (
        <View className="mt-4">
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleDateChange}
            maximumDate={new Date()}
            textColor="#FFFFFF"
          />
          {Platform.OS === "ios" && (
            <View className="flex-row gap-2 mt-3">
              <TouchableOpacity
                className="flex-1 bg-gray-500 py-2 rounded-lg"
                onPress={handleCloseDatePicker}
              >
                <Text className="text-white text-center font-medium">
                  İptal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-[#21BBD5] py-2 rounded-lg"
                onPress={handleConfirmDate}
              >
                <Text className="text-white text-center font-medium">
                  Tamam
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
