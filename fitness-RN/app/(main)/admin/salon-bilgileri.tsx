import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function SalonBilgileriScreen() {
  const { role = "admin" } = useLocalSearchParams<{ role?: string }>();
  const userRole = (role as "admin" | "trainer" | "member") || "admin";

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Salon Bilgileri" showBackButton={true} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Salon Header Card */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-4">
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 bg-[#21BBD5] rounded-full items-center justify-center mr-4">
              <Ionicons name="business" size={24} color="#FFFFFF" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xl font-bold">
                DIDPOOLFIT — Merkez Şube
              </Text>
              <Text className="text-[#21BBD5] text-sm">
                İnönü Cd. No:10 Kadıköy/İstanbul
              </Text>
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-white text-sm">📞 0 (218) 555 00 00</Text>
          </View>

          <View className="mb-4">
            <Text className="text-gray-400 text-xs">
              Hafta içi 07:00-23:00 • Hafta sonu 08:00-22:00
            </Text>
            <Text className="text-gray-400 text-xs">Toplam Üye: 1,248</Text>
          </View>
        </View>

        <View className="flex-row mb-4 gap-3">
          <View className="flex-1 bg-[#3A4857] rounded-xl p-4 flex-row items-center">
            <Ionicons name="wifi" size={20} color="#FFFFFF" />
            <Text className="text-white text-sm font-medium ml-2">Wi-Fi</Text>
          </View>
          <View className="flex-1 bg-[#3A4857] rounded-xl p-4 flex-row items-center">
            <Ionicons name="water" size={20} color="#FFFFFF" />
            <Text className="text-white text-sm font-medium ml-2">Duş</Text>
          </View>
        </View>

        <View className="flex-row mb-4 gap-3">
          <View className="flex-1 bg-[#3A4857] rounded-xl p-4 flex-row items-center">
            <Ionicons name="barbell" size={20} color="#FFFFFF" />
            <Text className="text-white text-sm font-medium ml-2">
              Serbest Ağırlık
            </Text>
          </View>
          <View className="flex-1 bg-[#3A4857] rounded-xl p-4 flex-row items-center">
            <Ionicons name="thermometer" size={20} color="#FFFFFF" />
            <Text className="text-white text-sm font-medium ml-2">Sauna</Text>
          </View>
        </View>

        {/* Kapasite Card */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-4">
          <Text className="text-gray-400 font-semibold text-lg mb-2">
            Kapasite
          </Text>
          <Text className="text-white text-4xl font-bold mb-2">450</Text>

          {/* Progress Bar */}
          <View className="mt-4 mb-4">
            <View className="w-full h-2 bg-gray-600 rounded-full">
              <View className="w-[60%] h-2 bg-[#21BBD5] rounded-full" />
            </View>
          </View>
        </View>

        {/* Personel Bilgileri */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-6">
          <Text className="text-white text-lg font-semibold mb-4">
            Personel
          </Text>

          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-400 text-sm">Resepsiyon</Text>
            <Text className="text-white text-sm">4</Text>
          </View>

          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-400 text-sm">Antrenör</Text>
            <Text className="text-white text-sm">16</Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-gray-400 text-sm">Temizlik</Text>
            <Text className="text-white text-sm">6</Text>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role={userRole} />
    </View>
  );
}
