import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

interface QREntryLog {
  id: number;
  name: string;
  lastEntry: Date;
}

export default function QRAdminScreen() {
  const [qrEntryLogs] = useState<QREntryLog[]>([
    {
      id: 1,
      name: "Dilara Kahraman",
      lastEntry: new Date("2023-09-01T10:00:00Z"),
    },
    {
      id: 2,
      name: "Mehmet Kaya",
      lastEntry: new Date("2023-09-02T11:30:00Z"),
    },
    {
      id: 3,
      name: "Ayşe Demir",
      lastEntry: new Date("2023-09-03T12:45:00Z"),
    },
  ]);

  const handleQRScan = () => {
    router.push("/(main)/shared/qr");
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="QR Kod Yönetimi"
        showBackButton={true}
        showMenuButton={false}
      />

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

        {/* Son Girişler */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <View className="flex-row items-center mb-4">
            <Text className="text-white font-bold text-lg">Son Girişler</Text>
          </View>
          {qrEntryLogs.map((entry) => (
            <View
              key={entry.id}
              className="flex-row items-center justify-between py-3 border-b border-gray-600 last:border-b-0"
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="person-circle-outline"
                  size={24}
                  color="#21BBD5"
                />
                <Text className="text-white font-medium ml-3">
                  {entry.name}
                </Text>
              </View>
              <Text className="text-gray-400 text-sm">
                {entry.lastEntry.toLocaleDateString("tr-TR")}{" "}
                {entry.lastEntry.toLocaleTimeString("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="admin" activeTab="qr" />
    </View>
  );
}
