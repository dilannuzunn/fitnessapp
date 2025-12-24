import React, { useState, useCallback } from "react";
import { View, TouchableOpacity, Platform } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";

interface DateInputProps {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
  placeholder?: string;
  maxDate?: boolean;
}

export default function DateInput({
  value,
  onChangeText,
  label,
  placeholder = "GG.AA.YYYY",
  maxDate = true,
}: DateInputProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);

  // value değiştiğinde selectedDate'i güncelle
  const getSelectedDate = useCallback(() => {
    if (value) {
      const parsed = parseDate(value);
      // Parse edilen tarih geçerli mi kontrol et (1970'ten sonra olmalı)
      if (parsed && parsed.getFullYear() >= 1970) {
        return parsed;
      }
    }
    // Varsayılan tarih: maxDate true ise bugün, false ise gelecek bir tarih
    // Her zaman 1970'ten sonra bir tarih döndür
    const defaultDate = maxDate ? new Date() : new Date(Date.now() + 86400000);
    // Eğer varsayılan tarih 1970'ten önceyse (olması gerekmez ama güvenlik için), bugünü kullan
    if (defaultDate.getFullYear() < 1970) {
      return new Date();
    }
    return defaultDate;
  }, [value, maxDate]);

  const [selectedDate, setSelectedDate] = useState(getSelectedDate());

  // value prop'u değiştiğinde selectedDate'i güncelle
  React.useEffect(() => {
    setSelectedDate(getSelectedDate());
  }, [value, getSelectedDate]);

  function parseDate(dateString: string): Date | null {
    if (!dateString || dateString.trim() === "") return null;
    const parts = dateString.split(".");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);

      // Geçerli bir tarih mi kontrol et (1970'ten sonra olmalı)
      if (
        !isNaN(day) &&
        !isNaN(month) &&
        !isNaN(year) &&
        year >= 1970 &&
        year < 2100
      ) {
        const date = new Date(year, month - 1, day);
        // Tarihin geçerli olduğunu doğrula
        if (
          date.getFullYear() === year &&
          date.getMonth() === month - 1 &&
          date.getDate() === day &&
          date.getFullYear() >= 1970
        ) {
          return date;
        }
      }
    }
    return null;
  }

  function formatDateToString(date: Date): string {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  }

  const handleDateChange = useCallback(
    (event: any, date?: Date) => {
      if (Platform.OS === "android") {
        setShowDatePicker(false);
      }

      if (date) {
        setSelectedDate(date);
        const formattedDate = formatDateToString(date);
        onChangeText(formattedDate);
      }
    },
    [onChangeText]
  );

  const handleOpenDatePicker = useCallback(() => {
    setShowDatePicker(true);
  }, []);

  const handleCloseDatePicker = useCallback(() => {
    setShowDatePicker(false);
  }, []);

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
            maximumDate={maxDate ? new Date() : undefined}
            minimumDate={new Date(1970, 0, 1)} // 1970'ten sonraki tarihleri seçebilmek için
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
                onPress={handleCloseDatePicker}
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
