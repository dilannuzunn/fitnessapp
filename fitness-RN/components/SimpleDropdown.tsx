import React, { useState, useRef } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  FlatList,
  TextInput,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface DropdownOption {
  id: number | string;
  name: string;
  [key: string]: any;
}

interface SimpleDropdownProps {
  options: DropdownOption[];
  selectedValue: string;
  onSelect: (option: DropdownOption) => void;
  label?: string;
  placeholder?: string;
  searchEnabled?: boolean;
}

export default function SimpleDropdown({
  options,
  selectedValue,
  onSelect,
  label,
  placeholder = "Seçiniz",
  searchEnabled = true,
}: SimpleDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOptions = options.filter((option) =>
    option.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (option: DropdownOption) => {
    onSelect(option);
    setIsOpen(false);
    setSearchQuery("");
  };

  return (
    <View className="mb-4 relative z-10">
      {label && <Text className="text-gray-300 text-sm mb-2">{label}</Text>}

      <TouchableOpacity
        onPress={() => setIsOpen(!isOpen)}
        className="bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568] flex-row items-center justify-between"
      >
        <Text className="text-white text-lg flex-1">
          {selectedValue || placeholder}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={20}
          color="#9CA3AF"
        />
      </TouchableOpacity>

      {isOpen && (
        <View
          className="absolute top-full left-0 right-0 mt-1 bg-[#3A4857] border border-[#4A5568] rounded-lg overflow-hidden"
          style={{ zIndex: 1000 }}
        >
          {searchEnabled && options.length > 5 && (
            <View className="px-3 py-2 border-b border-[#4A5568]">
              <View className="bg-[#2A2C38] rounded px-3 py-2 flex-row items-center">
                <Ionicons name="search" size={16} color="#9CA3AF" />
                <TextInput
                  className="flex-1 ml-2 text-white text-sm"
                  placeholder="Ara..."
                  placeholderTextColor="#6B7280"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
            </View>
          )}

          <ScrollView
            className="max-h-60"
            nestedScrollEnabled={true}
            scrollEnabled={true}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  onPress={() => handleSelect(option)}
                  className={`px-4 py-3 border-b border-[#4A5568]/30 ${
                    selectedValue === option.name
                      ? "bg-[#21BBD5]/20"
                      : "bg-transparent"
                  }`}
                >
                  <Text
                    className={`text-base ${
                      selectedValue === option.name
                        ? "text-[#21BBD5] font-semibold"
                        : "text-gray-300"
                    }`}
                  >
                    {option.name}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <View className="px-4 py-6 items-center">
                <Text className="text-gray-400">Sonuç bulunamadı</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
