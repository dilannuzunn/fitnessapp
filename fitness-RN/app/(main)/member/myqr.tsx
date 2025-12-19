import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function MemberQRScreen() {
  const handleQRScan = () => {
    router.push("/(main)/shared/qr");
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="MyQR" showBackButton={true} showMenuButton={false} />

      <ScrollView className="flex-1 px-4 pt-6">
        {/* QR Kod Tarama Bölümü */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <View className="flex-1 items-center mb-8">
            <Ionicons name="qr-code-outline" size={100} color="#21BBD5" />
          </View>
          <View className="items-center">
            <TouchableOpacity
              className="bg-[#21BBD5] rounded-xl py-3 px-8"
              onPress={handleQRScan}
            >
              <Text className="text-white text-center font-semibold">
                Kodu Tara
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="qr" />
    </View>
  );
}
