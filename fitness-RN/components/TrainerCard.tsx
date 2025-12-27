import React, { useState } from "react";
import { View, TouchableOpacity, Image } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { type Trainer } from "@/services/admin/antrenorService";
import PhoneNumberInput from "@/components/PhoneNumberInput";

interface TrainerCardProps {
  trainer: Trainer;
  onEdit: (trainer: Trainer) => void;
}

export default function TrainerCard({ trainer, onEdit }: TrainerCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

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
        {/* Status Badge */}
        {trainer.onLeave && (
          <View className="px-3 py-1 rounded-full bg-orange-600">
            <Text className="text-white text-xs font-medium">İzinli</Text>
          </View>
        )}
      </View>

      {/* Stats and Action Section */}
      <View className="flex-row items-center justify-between mt-4">
        <View className="flex-row items-center">
          <View className="flex-row items-center mr-4">
            <Ionicons name="people" size={16} color="#21BBD5" />
            <Text className="text-white text-sm ml-1">
              {trainer.students} öğrenci
            </Text>
          </View>

          {/* Expand/Collapse Button */}
          <TouchableOpacity
            onPress={() => setIsExpanded(!isExpanded)}
            className="flex-row items-center"
          >
            <Text className="text-gray-400 text-sm mr-1">Detaylar</Text>
            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={16}
              color="#9CA3AF"
            />
          </TouchableOpacity>
        </View>

        {/* Edit Button */}
        <TouchableOpacity
          className="bg-purple-500 px-4 py-2 rounded-lg"
          onPress={() => onEdit(trainer)}
        >
          <Text className="text-white text-xs font-medium">Düzenle</Text>
        </TouchableOpacity>
      </View>

      {/* Expanded Details Section */}
      {isExpanded && (
        <View className="mt-4 pt-4 border-t border-gray-600">
          <View className="space-y-3">
            {/* Experience */}
            <View className="flex-row items-center mb-2">
              <Ionicons name="time-outline" size={16} color="#21BBD5" />
              <Text className="text-gray-300 text-sm ml-2 mr-2">Deneyim:</Text>
              <Text className="text-white text-sm">{trainer.experience}</Text>
            </View>

            {/* Gender */}
            {trainer.gender && (
              <View className="flex-row items-center mb-2">
                <Ionicons name="person-outline" size={16} color="#21BBD5" />
                <Text className="text-gray-300 text-sm ml-2 mr-2">
                  Cinsiyet:
                </Text>
                <Text className="text-white text-sm">{trainer.gender}</Text>
              </View>
            )}

            {/* Phone */}
            {trainer.phone && (
              <View className="flex-row items-center mb-2">
                <Ionicons name="call-outline" size={16} color="#21BBD5" />
                <Text className="text-gray-300 text-sm ml-2 mr-2">
                  Telefon:
                </Text>
                <View style={{ flex: 1 }}>
                  <PhoneNumberInput
                    value={trainer.phone}
                    onChangeText={() => {}}
                    showIcon={false}
                    label={""}
                  />
                </View>
              </View>
            )}

            {/* Email */}
            {trainer.email && (
              <View className="flex-row items-center mb-2">
                <Ionicons name="mail-outline" size={16} color="#21BBD5" />
                <Text className="text-gray-300 text-sm ml-2 mr-2">E-mail:</Text>
                <Text className="text-white text-sm">{trainer.email}</Text>
              </View>
            )}

            {/* Hourly Rate */}
            {trainer.hourlyRate && (
              <View className="flex-row items-center mb-2">
                <Ionicons name="cash-outline" size={16} color="#21BBD5" />
                <Text className="text-gray-300 text-sm ml-2 mr-2">
                  Saatlik Ücret:
                </Text>
                <Text className="text-white text-sm">{trainer.hourlyRate}</Text>
              </View>
            )}

            {/* Capacity */}
            <View className="flex-row items-center mb-2">
              <Ionicons name="people-outline" size={16} color="#21BBD5" />
              <Text className="text-gray-300 text-sm ml-2 mr-2">
                Aylık Kapasite:
              </Text>
              <Text className="text-white text-sm">
                {trainer.capacity || 0}
              </Text>
            </View>

            {/* Monthly Private Lesson Hours */}
            {trainer.monthlyPrivateLessonHours && (
              <View className="flex-row items-center mb-2">
                <Ionicons name="calendar-outline" size={16} color="#21BBD5" />
                <Text className="text-gray-300 text-sm ml-2 mr-2">
                  Aylık Özel Ders:
                </Text>
                <Text className="text-white text-sm">
                  {trainer.monthlyPrivateLessonHours} saat
                </Text>
              </View>
            )}

            {/* Status */}
            <View className="flex-row items-center mb-2">
              <Ionicons
                name="checkmark-circle-outline"
                size={16}
                color="#21BBD5"
              />
              <Text className="text-gray-300 text-sm ml-2 mr-2">Durum:</Text>
              <Text className="text-white text-sm">{trainer.status}</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
