import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface Member {
  id: number;
  name: string;
  phone: string;
  package: string;
  status: string;
  remainingDays: number;
  totalVisits: number;
  email?: string;
  birthDate?: string;
  gender?: string;
  emergencyContact?: string;
  notes?: string;
}

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
}

export default function MemberCard({ member, onEdit }: MemberCardProps) {
  return (
    <View className="bg-[#3A4857] rounded-2xl p-4 mb-3 flex-row items-center">
      {/* Profile Circle */}
      <View className="w-12 h-12 bg-[#21BBD5] rounded-full items-center justify-center mr-4">
        <Text className="text-white font-bold text-lg">
          {member.name.charAt(0)}
        </Text>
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
