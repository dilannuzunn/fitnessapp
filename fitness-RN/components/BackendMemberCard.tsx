import React from "react";
import { View, TouchableOpacity, Image } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { type MemberResponse } from "@/services/admin/uyeService";

interface BackendMemberCardProps {
  member: MemberResponse;
  onEdit: (member: MemberResponse) => void;
}
const manImage = require("@/assets/images/man.png");
const womanImage = require("@/assets/images/woman.png");

export default function BackendMemberCard({
  member,
  onEdit,
}: BackendMemberCardProps) {
  // Resim Kaynağını Belirle
  let imageSource;

  if (member.Fotograf) {
    // 1. Profil fotosu varsa onu kullan
    imageSource = { uri: member.Fotograf };
  } else {
    // 2. Yoksa Cinsiyete bak (0: Erkek, 1: Kadın)
    // Not: Service'de string "Kadın" yaptıysan ona göre kontrol et
    if (member.Cinsiyet === "1" || member.gender === "Kadın") {
      imageSource = womanImage;
    } else {
      imageSource = manImage; // Varsayılan Erkek
    }
  }
  return (
    <View className="bg-[#3A4857] rounded-2xl p-4 mb-3 flex-row items-center">
      {/* Profile Circle */}
      <View className="w-12 h-12 rounded-full mr-4 overflow-hidden">
        <Image
          source={
            member.Fotograf && member.Fotograf.startsWith("http")
              ? { uri: member.Fotograf } // Backend URL
              : imageSource // Default cinsiyet görseli
          }
          className="w-12 h-12 rounded-full"
          resizeMode="cover"
        />
      </View>

      {/* Member Info */}
      <View className="flex-1">
        <Text className="text-white font-semibold text-base mb-1">
          {`${member.Ad} ${member.Soyad}`}
        </Text>
        <Text className="text-gray-400 text-sm mb-1">{member.Telefon}</Text>
        <View className="flex-row items-center">
          <Text className="text-[#21BBD5] text-sm font-medium">
            {member.PaketAdi}
          </Text>
          <Text className="text-gray-400 text-xs ml-2">
            {member.KalanGun} gün kaldı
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
