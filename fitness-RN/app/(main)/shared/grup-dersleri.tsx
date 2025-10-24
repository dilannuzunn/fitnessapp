import React from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useLocalSearchParams } from "expo-router";

export default function GrupDersleriScreen() {
  const { role = "member" } = useLocalSearchParams<{ role?: string }>();
  const userRole = (role as "admin" | "trainer" | "member") || "member";

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Grup Dersleri" showBackButton={true} />

      <ScrollView className="flex-1 px-6 pt-6">
        <View className="bg-[#3A3D4A] rounded-lg p-6 mb-4">
          <Text className="text-white text-lg font-semibold mb-4">
            {userRole === "admin"
              ? "Ders Yönetimi"
              : userRole === "trainer"
              ? "Verdiğim Dersler"
              : "Katıldığım Dersler"}
          </Text>

          <View className="mb-3">
            <Text className="text-gray-400 text-sm">Bugünün Dersleri</Text>
            <Text className="text-white text-md">09:00 - Yoga (Beginner)</Text>
            <Text className="text-white text-md">
              11:00 - Pilates (Advanced)
            </Text>
            <Text className="text-white text-md">17:00 - HIIT Training</Text>
          </View>

          {userRole === "admin" && (
            <View className="mb-3">
              <Text className="text-gray-400 text-sm">Toplam Ders Sayısı</Text>
              <Text className="text-white text-md">127 Aktif Ders</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role={userRole} />
    </View>
  );
}
