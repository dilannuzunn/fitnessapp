import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface PrivateLesson {
  id: number;
  date: string;
  time: string;
  room: string;
  member: string;
  trainer: string;
  status: "Planlandı" | "Onaylandı";
}

interface PrivateLessonCardProps {
  lesson: PrivateLesson;
  onEdit?: (lesson: PrivateLesson) => void;
  onApprove?: (lesson: PrivateLesson) => void;
}

export default function PrivateLessonCard({
  lesson,
  onEdit,
  onApprove,
}: PrivateLessonCardProps) {
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Planlandı":
        return "bg-gray-500";
      case "Onaylandı":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <View className="bg-[#3A4857] rounded-2xl p-5 mb-4">
      {/* Header with Date and Time */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <Ionicons name="calendar" size={20} color="#21BBD5" />
          <View className="ml-3">
            <Text className="text-white font-bold text-lg">{lesson.date}</Text>
            <Text className="text-gray-400 text-sm">{lesson.room}</Text>
          </View>
        </View>
        <View
          className={`px-3 py-1 rounded-full ${getStatusStyle(lesson.status)}`}
        >
          <Text className="text-white text-xs font-medium">
            {lesson.status}
          </Text>
        </View>
      </View>

      {/* Member and Trainer Info */}
      <View className="mb-4">
        <View className="flex-row items-center mb-2">
          <Ionicons name="person" size={16} color="#21BBD5" />
          <Text className="text-gray-300 text-sm ml-2">Üye:</Text>
          <Text className="text-white text-sm font-medium ml-1">
            {lesson.member}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="fitness" size={16} color="#21BBD5" />
          <Text className="text-gray-300 text-sm ml-2">Eğitmen:</Text>
          <Text className="text-white text-sm font-medium ml-1">
            {lesson.trainer}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      {lesson.status === "Planlandı" ? (
        <View className="flex-row gap-3">
          <TouchableOpacity
            className="flex-1 bg-green-500 py-3 rounded-xl"
            onPress={() => onApprove?.(lesson)}
          >
            <Text className="text-white text-center font-semibold">Onayla</Text>
          </TouchableOpacity>
          {onEdit && (
            <TouchableOpacity
              className="flex-1 bg-[#21BBD5] py-3 rounded-xl"
              onPress={() => onEdit(lesson)}
            >
              <Text className="text-white text-center font-semibold">
                Düzenle
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View className="py-3 rounded-xl bg-green-500">
          <Text className="text-white text-center font-semibold">
            {lesson.status}
          </Text>
        </View>
      )}
    </View>
  );
}
