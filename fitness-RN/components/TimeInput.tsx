import React, { useState, useCallback } from "react";
import { View, TouchableOpacity, Modal, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface TimeInputProps {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
  placeholder?: string;
}

export default function TimeInput({
  value,
  onChangeText,
  label = "Saat",
  placeholder = "00:00",
}: TimeInputProps) {
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedHour, setSelectedHour] = useState(
    value ? parseInt(value.split(":")[0]) : 9,
  );
  const [selectedMinute, setSelectedMinute] = useState(
    value ? parseInt(value.split(":")[1]) : 0,
  );

  const handleTimeChange = useCallback(() => {
    const formattedTime = `${String(selectedHour).padStart(2, "0")}:${String(
      selectedMinute,
    ).padStart(2, "0")}`;
    onChangeText(formattedTime);
    setShowTimePicker(false);
  }, [selectedHour, selectedMinute, onChangeText]);

  const handleOpenTimePicker = useCallback(() => {
    setShowTimePicker(true);
  }, []);

  const handleCloseTimePicker = useCallback(() => {
    setShowTimePicker(false);
  }, []);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-white text-base font-medium mb-2">{label}</Text>
      )}
      <TouchableOpacity
        className="flex-row items-center bg-[#3A4857] px-4 py-3 rounded-xl border border-[#4A4D5A]"
        onPress={handleOpenTimePicker}
      >
        <Ionicons name="time-outline" size={20} color="#21BBD5" />
        <Text
          className={`ml-3 flex-1 text-base ${
            value ? "text-white" : "text-gray-400"
          }`}
        >
          {value || placeholder}
        </Text>
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      </TouchableOpacity>

      <Modal
        visible={showTimePicker}
        transparent
        animationType="fade"
        onRequestClose={handleCloseTimePicker}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-[#2A2C38] rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-white text-xl font-bold">Saat Seçin</Text>
              <TouchableOpacity onPress={handleCloseTimePicker}>
                <Ionicons name="close" size={28} color="white" />
              </TouchableOpacity>
            </View>

            {/* Time Picker */}
            <View className="flex-row justify-center items-center gap-4 mb-6">
              {/* Hours */}
              <View className="flex-1">
                <Text className="text-gray-400 text-sm mb-2 text-center">
                  Saat
                </Text>
                <View className="bg-[#3A4857] rounded-lg overflow-hidden h-40 border border-[#4A5568]">
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    scrollEventThrottle={16}
                  >
                    {hours.map((hour) => (
                      <TouchableOpacity
                        key={hour}
                        className={`py-3 px-4 items-center justify-center border-b border-[#4A5568] ${
                          selectedHour === hour ? "bg-[#21BBD5]" : ""
                        }`}
                        onPress={() => setSelectedHour(hour)}
                      >
                        <Text
                          className={`text-lg font-semibold ${
                            selectedHour === hour
                              ? "text-white"
                              : "text-gray-400"
                          }`}
                        >
                          {String(hour).padStart(2, "0")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>

              {/* Separator */}
              <Text className="text-white text-2xl font-bold">:</Text>

              {/* Minutes */}
              <View className="flex-1">
                <Text className="text-gray-400 text-sm mb-2 text-center">
                  Dakika
                </Text>
                <View className="bg-[#3A4857] rounded-lg overflow-hidden h-40 border border-[#4A5568]">
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    scrollEventThrottle={16}
                  >
                    {minutes.map((minute) => (
                      <TouchableOpacity
                        key={minute}
                        className={`py-3 px-4 items-center justify-center border-b border-[#4A5568] ${
                          selectedMinute === minute ? "bg-[#21BBD5]" : ""
                        }`}
                        onPress={() => setSelectedMinute(minute)}
                      >
                        <Text
                          className={`text-lg font-semibold ${
                            selectedMinute === minute
                              ? "text-white"
                              : "text-gray-400"
                          }`}
                        >
                          {String(minute).padStart(2, "0")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={handleCloseTimePicker}
                className="flex-1 bg-[#3A4857] py-3 rounded-lg items-center"
              >
                <Text className="text-gray-400 font-semibold text-lg">
                  İptal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleTimeChange}
                className="flex-1 bg-[#21BBD5] py-3 rounded-lg items-center"
              >
                <Text className="text-white font-semibold text-lg">Seç</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
