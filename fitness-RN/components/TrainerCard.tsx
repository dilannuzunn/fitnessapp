import React from "react";
import { View, TouchableOpacity, Image } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface Trainer {
  id: number;
  name: string;
  specialty: string;
  students: number;
  experience: string;
  status: string;
  onLeave?: boolean;
  gender?: "Erkek" | "Kadın";
  photo?: string;
  phone?: string;
  email?: string;
  certification?: string;
  hourlyRate?: string;
  availability?: string[];
  bio?: string;
}

interface TrainerCardProps {
  trainer: Trainer;
  onEdit: (trainer: Trainer) => void;
}

export default function TrainerCard({ trainer, onEdit }: TrainerCardProps) {
  return (
    <View className="bg-[#3A4857] rounded-2xl p-4 mb-4">
      {/* Header Section */}
      <View className="flex-row items-start justify-between">
        <View className="flex-row items-center flex-1">
          {trainer.photo ? (
            <Image
              source={{ uri: trainer.photo }}
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                marginRight: 16,
              }}
            />
          ) : (
            <View className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full items-center justify-center mr-4">
              <Text className="text-white font-bold text-lg">
                {trainer.name.charAt(0)}
              </Text>
            </View>
          )}
          <View className="flex-1">
            <Text className="text-white font-bold text-lg mb-1">
              {trainer.name}
            </Text>
            <Text className="text-gray-300 text-sm">{trainer.specialty}</Text>
          </View>
        </View>
        {/* Only show badge for trainers on leave */}
        {trainer.onLeave && (
          <View className="px-3 py-1 rounded-full bg-orange-600">
            <Text className="text-white text-xs font-medium">İzinli</Text>
          </View>
        )}
      </View>

      {/* Stats and Action Section - All in same line */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="flex-row items-center">
            <Ionicons name="people" size={16} color="#21BBD5" />
            <Text className="text-white text-sm ml-1">
              {trainer.students} öğrenci
            </Text>
          </View>
        </View>

        {/* Edit Button aligned with stats */}
        <TouchableOpacity
          className="bg-purple-500 px-4 py-2 rounded-lg"
          onPress={() => onEdit(trainer)}
        >
          <Text className="text-white text-xs font-medium">Düzenle</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
