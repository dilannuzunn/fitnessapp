import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { type GroupClass } from "@/services/admin/dersService";
import { useTrainerStore } from "@/store/trainerStore";

interface GroupClassCardProps {
  groupClass: GroupClass;
  onEdit: (groupClass: GroupClass) => void;
}

export default function GroupClassCard({
  groupClass,
  onEdit,
}: GroupClassCardProps) {
  const { trainers } = useTrainerStore();
  const trainerName = groupClass.trainerId
    ? trainers.find((t) => t.id === groupClass.trainerId)?.name ||
      "Belirtilmemiş"
    : "Belirtilmemiş";

  return (
    <View className="bg-[#3A4857] rounded-2xl p-5 mb-4">
      {/* Header with Class Name and Edit Button */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center flex-1 gap-2">
          <Text className="text-white font-bold text-xl">
            {groupClass.name}
          </Text>
          {groupClass.currentCapacity >= groupClass.capacity && (
            <View className="bg-[#e485de]/50 px-3 py-1 rounded-full">
              <Text className="text-white text-xs font-semibold">Dolu</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          className="bg-purple-500 px-4 py-2 rounded-full"
          onPress={() => onEdit(groupClass)}
        >
          <Text className="text-white text-xs font-medium">Düzenle</Text>
        </TouchableOpacity>
      </View>

      {/* Time and Days Info */}
      <View className="flex-row items-center mb-3">
        <Ionicons name="time" size={16} color="#21BBD5" />
        <Text className="text-white text-sm ml-2">
          {groupClass.startTime} - {groupClass.endTime}
        </Text>
      </View>

      {/* Days Info */}
      <View className="flex-row items-center mb-3">
        <Ionicons name="calendar" size={16} color="#21BBD5" />
        <Text className="text-gray-400 text-sm ml-2">
          {groupClass.days.join(", ")}
        </Text>
      </View>

      {/* Capacity Info */}
      <View className="mb-3">
        <Text className="text-gray-400 text-sm">
          {groupClass.currentCapacity}/{groupClass.capacity} Kişi
        </Text>
      </View>

      {/* Instructor Info */}
      <View className="flex-row items-center">
        <Ionicons name="person" size={16} color="#21BBD5" />
        <Text className="text-gray-300 text-sm ml-2">Eğitmen:</Text>
        <Text className="text-white text-sm font-medium ml-1">
          {trainerName}
        </Text>
      </View>
    </View>
  );
}
