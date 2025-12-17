import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useUserProfileStore } from "@/store/userProfileStore";

interface QREntryLog {
  id: number;
  name: string;
  lastEntry: Date;
}

export default function MyQRScreen() {
  const { profile } = useUserProfileStore();

  // Mock data - gerçek uygulamada bu veriler context'ten gelecek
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

  const generateMyQR = () => {
    Alert.alert(
      "QR Kodum",
      `${profile?.name || "Kullanıcı"} için QR kod oluşturuldu`,
      [{ text: "Tamam" }]
    );
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="QR Kod" showBackButton={true} showMenuButton={false} />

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
                QR Kodu Tara
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Benim QR Kodum */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-white font-bold text-lg">Benim QR Kodum</Text>
            <TouchableOpacity onPress={generateMyQR}>
              <Ionicons name="refresh" size={20} color="#21BBD5" />
            </TouchableOpacity>
          </View>

          <View className="items-center py-4">
            <View className="bg-white p-4 rounded-xl mb-4">
              <Ionicons name="qr-code" size={80} color="#2A2C38" />
            </View>
            <Text className="text-gray-300 text-sm text-center">
              {profile?.name || "Kullanıcı"} için giriş QR kodu
            </Text>
            <Text className="text-gray-500 text-xs text-center mt-1">
              Üye No: 001
            </Text>
          </View>

          <TouchableOpacity
            className="bg-[#21BBD5]/20 border border-[#21BBD5] rounded-xl py-3"
            onPress={generateMyQR}
          >
            <Text className="text-[#21BBD5] text-center font-semibold">
              QR Kodu Paylaş
            </Text>
          </TouchableOpacity>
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
    </View>
  );
}
