import React, { useEffect, useState } from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

type Salon = {
  salon_id: number;
  ad: string;
  adres: string;
  telefon: string;
  kapasite: number;
  ozellikler: string[];
};

export default function SalonBilgileriScreen() {
  const { role = "admin" } = useLocalSearchParams<{ role?: string }>();
  const userRole = (role as "admin" | "trainer" | "member") || "admin";

  const [salonlar, setSalonlar] = useState<Salon[]>([]);

  useEffect(() => {
    fetch("http://10.0.2.2:5196/api/Salon")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSalonlar(data);
        } else {
          console.error("API array dönmedi:", data);
          setSalonlar([]);
        }
      })
      .catch((err) => {
        console.error("Salon API Hatası:", err);
        setSalonlar([]);
      });
  }, []);

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Salon Bilgileri" showBackButton={true} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {salonlar.map((salon) => (
          <View key={salon.salon_id}>
            {/* Salon Kartı */}
            <View className="bg-[#3A4857] rounded-2xl p-6 mb-4">
              <View className="flex-row items-center mb-4">
                <View className="w-12 h-12 bg-[#21BBD5] rounded-full items-center justify-center mr-4">
                  <Ionicons name="business" size={24} color="#FFFFFF" />
                </View>

                <View className="flex-1">
                  <Text className="text-white text-xl font-bold">
                    {salon.ad}
                  </Text>
                  <Text className="text-[#21BBD5] text-sm">{salon.adres}</Text>
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-white text-sm">📞 {salon.telefon}</Text>
              </View>

              <View className="mb-2">
                <Text className="text-gray-400 text-xs">
                  Kapasite: {salon.kapasite}
                </Text>
              </View>
            </View>

            {/* Özellikler */}
            {Array.isArray(salon.ozellikler) && salon.ozellikler.length > 0 && (
              <View className="flex-row flex-wrap gap-3 mb-6">
                {salon.ozellikler.map((ozellik, index) => (
                  <View
                    key={index}
                    className="bg-[#3A4857] rounded-xl p-4 flex-row items-center"
                  >
                    <Ionicons name="star" size={20} color="#FFFFFF" />
                    <Text className="text-white text-sm font-medium ml-2">
                      {ozellik}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <RoleBasedBottomNav role={userRole} />
    </View>
  );
}
