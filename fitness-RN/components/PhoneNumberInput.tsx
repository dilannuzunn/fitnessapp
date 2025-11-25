import React, { useCallback } from "react";
import { View } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import { Ionicons } from "@expo/vector-icons";

interface PhoneNumberInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  showIcon?: boolean;
}

export default function PhoneNumberInput({
  value,
  onChangeText,
  placeholder = "0555 555 55 55",
  label = "Telefon Numarası",
  showIcon = true,
}: PhoneNumberInputProps) {
  const formatPhoneNumber = useCallback(
    (text: string) => {
      // Sadece rakam al
      const cleaned = text.replace(/\D/g, "");

      // Maksimum 11 karakter
      if (cleaned.length > 11) {
        return value;
      }

      // Format: 0555 555 55 55 (4-3-2-2)
      let formatted = "";
      if (cleaned.length <= 4) {
        formatted = cleaned;
      } else if (cleaned.length <= 7) {
        formatted = `${cleaned.slice(0, 4)} ${cleaned.slice(4)}`;
      } else if (cleaned.length <= 9) {
        formatted = `${cleaned.slice(0, 4)} ${cleaned.slice(
          4,
          7
        )} ${cleaned.slice(7)}`;
      } else {
        formatted = `${cleaned.slice(0, 4)} ${cleaned.slice(
          4,
          7
        )} ${cleaned.slice(7, 9)} ${cleaned.slice(9, 11)}`;
      }

      onChangeText(formatted);
    },
    [value, onChangeText]
  );

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-white text-base font-medium mb-2">{label}</Text>
      )}
      <View
        className={`flex-row items-center bg-[#3A4857] px-4 py-3 rounded-xl ${
          showIcon ? "border border-[#4A4D5A]" : ""
        }`}
      >
        {showIcon && <Ionicons name="call-outline" size={20} color="#21BBD5" />}
        <TextInput
          className={`${showIcon ? "ml-3" : ""} flex-1 text-white text-base`}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={formatPhoneNumber}
          keyboardType="phone-pad"
          maxLength={14} // 11 rakam + 3 boşluk
        />
      </View>
    </View>
  );
}
