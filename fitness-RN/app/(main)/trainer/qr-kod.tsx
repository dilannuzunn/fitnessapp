import React from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useUserProfileStore } from "@/store/userProfileStore";

export default function TrainerQRScreen() {
  const { profile } = useUserProfileStore();

  const generateMyQR = () => {
    Alert.alert(
      "QR Kodum",
      `${profile?.name || "Antrenör"} için QR kod yenilendi`,
      [{ text: "Tamam" }]
    );
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="MyQR" showBackButton={true} showMenuButton={false} />

      <View className="flex-1 items-center justify-center px-6">
        {/* Büyük QR Kod */}
        <View className="flex-row items-center justify-between w-full mb-6">
          <TouchableOpacity onPress={generateMyQR}>
            <Ionicons name="refresh" size={24} color="#21BBD5" />
          </TouchableOpacity>
        </View>

        <View className="items-center">
          <View className="bg-white p-8 rounded-2xl mb-6">
            <Ionicons name="qr-code" size={200} color="#2A2C38" />
          </View>

          <Text className="text-gray-300 text-lg font-semibold text-center mb-2">
            {profile?.name || "Kullanıcı"}
          </Text>
          <Text className="text-gray-500 text-sm text-center mb-2">
            Üye No: 001
          </Text>
          <Text className="text-gray-400 text-xs text-center">
            Giriş için bu QR kodu kullanın
          </Text>
        </View>
      </View>

      <RoleBasedBottomNav role="trainer" activeTab="qr" />
    </View>
  );
}
