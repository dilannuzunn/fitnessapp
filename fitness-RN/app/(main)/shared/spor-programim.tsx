import React from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useLocalSearchParams } from "expo-router";

export default function SporProgramimScreen() {
  const { role = "member" } = useLocalSearchParams<{ role?: string }>();
  const userRole = (role as "admin" | "trainer" | "member") || "member";

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Spor Programım" showBackButton={true} />

      <ScrollView className="flex-1 px-6 pt-6">
        <View className="bg-[#3A3D4A] rounded-lg p-6 mb-4">
          <Text className="text-white text-lg font-semibold mb-4">
            {userRole === "trainer" ? "Program Yönetimi" : "Kişisel Programım"}
          </Text>

          <View className="mb-3">
            <Text className="text-gray-400 text-sm">Haftalık Program</Text>
            <Text className="text-white text-md">Pazartesi: Upper Body</Text>
            <Text className="text-white text-md">Çarşamba: Lower Body</Text>
            <Text className="text-white text-md">Cuma: Cardio</Text>
          </View>

          {userRole === "trainer" && (
            <View className="mb-3">
              <Text className="text-gray-400 text-sm">Aktif Öğrenciler</Text>
              <Text className="text-white text-md">23 Kişi</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role={userRole} />
    </View>
  );
}
