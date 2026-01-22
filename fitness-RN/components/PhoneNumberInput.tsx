import React, { useCallback, useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import { Ionicons } from "@expo/vector-icons";
import {
  validatePhoneNumber,
  getPhoneValidationMessage,
} from "@/utils/validationHelper";

interface PhoneNumberInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  showIcon?: boolean;
  showValidation?: boolean;
}

export default function PhoneNumberInput({
  value,
  onChangeText,
  placeholder = "0555 555 55 55",
  label = "Telefon Numarası",
  showIcon = true,
  showValidation = true,
}: PhoneNumberInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const isValid = value.trim() === "" ? true : validatePhoneNumber(value);
  const validationMessage = getPhoneValidationMessage(value);

  const formatPhoneNumber = useCallback(
    (text: string) => {
      // Sadece rakam al
      const cleaned = text.replace(/\D/g, "");

      // Maksimum 11 karakter
      if (cleaned.length > 11) {
        return;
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
    [onChangeText]
  );

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-white text-base font-medium mb-2">{label}</Text>
      )}
      <View
        className={`flex-row items-center px-4 py-3 rounded-xl ${
          isFocused
            ? "bg-[#21BBD5]/10 border border-[#21BBD5]"
            : "bg-[#3A4857] border border-[#4A4D5A]"
        }`}
      >
        {showIcon && (
          <Ionicons name="call-outline" size={20} color="#21BBD5" />
        )}
        <TextInput
          className={`${showIcon ? "ml-3" : ""} flex-1 text-white text-base`}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={formatPhoneNumber}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          keyboardType="phone-pad"
          maxLength={14} // 11 rakam + 3 boşluk
        />
        {showValidation && value.trim() !== "" && (
          <Ionicons
            name={isValid ? "checkmark-circle" : "close-circle"}
            size={20}
            color={isValid ? "#10B981" : "#EF4444"}
          />
        )}
      </View>
      {showValidation && !isValid && validationMessage && (
        <Text className="text-red-400 text-xs mt-1">{validationMessage}</Text>
      )}
    </View>
  );
}
