import React from "react";
import { View, TouchableOpacity, Image } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { type Member } from "@/context/MemberStorageContext";

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
}

export default function MemberCard({ member, onEdit }: MemberCardProps) {
  return (
    <View className="bg-[#3A4857] rounded-2xl p-4 mb-3 flex-row items-center">
      {/* Profile Circle */}
      <View className="w-12 h-12 rounded-full mr-4 overflow-hidden">
        <Image
          source={
            member.gender === "Kadın" || member.gender === "kadın"
              ? require("@/assets/images/woman.png")
              : member.gender === "Erkek" || member.gender === "erkek"
              ? require("@/assets/images/man.png")
              : require("@/assets/images/man.png") // Varsayılan
          }
          className="w-12 h-12 rounded-full"
          resizeMode="cover"
        />
      </View>

      {/* Member Info */}
      <View className="flex-1">
        <Text className="text-white font-semibold text-base mb-1">
          {member.name}
        </Text>
        <Text className="text-gray-400 text-sm mb-1">{member.phone}</Text>
        <View className="flex-row items-center">
          <Text className="text-[#21BBD5] text-sm font-medium">
            {member.package}
          </Text>
          <Text className="text-gray-400 text-xs ml-2">
            {member.remainingDays} gün kaldı
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View className="items-end">
        <TouchableOpacity
          className="bg-purple-500 px-4 py-2 rounded-lg"
          onPress={() => onEdit(member)}
        >
          <Text className="text-white text-xs font-medium">Düzenle</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
