import React, { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import { Ionicons } from "@expo/vector-icons";
import {
  validateEmail,
  getEmailValidationMessage,
} from "@/utils/validationHelper";

interface EmailInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  showIcon?: boolean;
  showValidation?: boolean;
  editable?: boolean;
}

export default function EmailInput({
  value,
  onChangeText,
  placeholder = "email@example.com",
  label = "E-posta",
  showIcon = true,
  showValidation = true,
  editable = true,
}: EmailInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const isValid = value.trim() === "" ? true : validateEmail(value);
  const validationMessage = getEmailValidationMessage(value);

  const handleChange = (text: string) => {
    onChangeText(text);
  };

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-white text-base font-medium mb-2">{label}</Text>
      )}
      <View
        className={`flex-row items-center px-4 py-3 rounded-xl ${
          !editable
            ? "bg-[#1A1D28] border border-[#3A4857] opacity-60"
            : isFocused
            ? "bg-[#21BBD5]/10 border border-[#21BBD5]"
            : "bg-[#3A4857] border border-[#4A4D5A]"
        }`}
      >
        {showIcon && (
          <Ionicons name="mail-outline" size={20} color="#21BBD5" />
        )}
        <TextInput
          className={`${showIcon ? "ml-3" : ""} flex-1 text-white text-base`}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={editable}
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
