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
      return parseDate(value);
    }
    return maxDate ? new Date() : new Date(Date.now() + 86400000); // İlerideki bir tarih
  }, [value, maxDate]);

  const [selectedDate, setSelectedDate] = useState(getSelectedDate());

  // value prop'u değiştiğinde selectedDate'i güncelle
  React.useEffect(() => {
    setSelectedDate(getSelectedDate());
  }, [value, getSelectedDate]);

  function parseDate(dateString: string): Date {
    if (!dateString) return new Date();
    const parts = dateString.split(".");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);
      
      // Geçerli bir tarih mi kontrol et
      if (!isNaN(day) && !isNaN(month) && !isNaN(year) && year > 1900) {
        const date = new Date(year, month - 1, day);
        // Tarihin geçerli olduğunu doğrula
        if (date.getFullYear() === year && 
            date.getMonth() === month - 1 && 
            date.getDate() === day) {
          return date;
        }
      }
    }
    return new Date();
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
