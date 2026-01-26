import React, { useState, useEffect, useCallback } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import MenuCard from "@/components/MenuCard";
import { router, useFocusEffect } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { gymActivityService } from "@/services/member/gymActivityService";

export default function AdminScreen() {
  const { clearAuth } = useAuthStore();
  const [femaleCount, setFemaleCount] = useState(0);
  const [maleCount, setMaleCount] = useState(0);
  const [capacity, setCapacity] = useState(100);

  useEffect(() => {
    loadGymActivity();
  }, []);

  // Sayfa focus olduğunda sayıları yenile (QR'dan geri gelince)
  useFocusEffect(
    useCallback(() => {
      console.log("🔄 Admin screen focused, refreshing gym activity...");
      loadGymActivity();
    }, []),
  );

  const loadGymActivity = async () => {
    try {
      const data = await gymActivityService.getCurrentlyInGym();
      setFemaleCount(data.kadinSayisi);
      setMaleCount(data.erkekSayisi);
      setCapacity(data.kapasite);
    } catch (error) {
      console.error("Error loading gym activity:", error);
    }
  };
  const menuItems = [
    { title: "Salon\nBilgileri", icon: "business-outline" },
    { title: "Salon\nPaketleri", icon: "pricetag-outline" },
    { title: "Tüm Üyeler", icon: "people-outline" },
    { title: "Tüm antrenörler", icon: "people-outline" },
    { title: "Özel Dersler", icon: "person-outline" },
    { title: "Grup Dersleri", icon: "people-circle-outline" },
    { title: "QR girişi", icon: "qr-code-outline" },
    { title: "Kupon Yönetimi", icon: "ticket-outline" },
  ];

  const handleMenuPress = (title: string) => {
    // Menu navigation based on title - Admin specific routing
    switch (title) {
      case "Salon\nBilgileri":
        router.push("/(main)/admin/salon-bilgileri");
        break;
      case "Salon\nPaketleri":
        router.push("/(main)/admin/salon-paketleri");
        break;
      case "Tüm Üyeler":
        router.push("/(main)/admin/tum-uyeler");
        break;
      case "Tüm antrenörler":
        router.push("/(main)/admin/tum-antrenorler");
        break;
      case "Özel Dersler":
        router.push("/(main)/admin/ozel-dersler");
        break;
      case "Grup Dersleri":
        router.push("/(main)/admin/grup-dersleri");
        break;
      case "QR girişi":
        router.push("/(main)/admin/qrAdmin");
        break;
      case "Kupon Yönetimi":
        router.push("/(main)/admin/kupon-yonetimi");
        break;
      default:
        console.log("Menu pressed:", title);
    }
  };

  const handleLogout = async () => {
    await clearAuth();
    router.replace("/(auth)/otp");
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Admin Panel"
        showBackButton={false}
        showMenuButton={false}
      />

      {/* Çıkış Butonu */}
      <TouchableOpacity
        onPress={handleLogout}
        className="absolute top-16 right-6 z-50 px-4 py-4"
      >
        <Text className="text-[#21BBD5] font-semibold text-base">Çıkış</Text>
      </TouchableOpacity>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="mx-6 mt-6 mb-8">
          {/* Salon Doluluk Oranı */}
          <View className="bg-[#3A3D4A] rounded-xl p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-white text-md font-semibold">
                <Ionicons name="person" size={20} color="#ffffffff" />
                Salon Doluluk Oranı
              </Text>

              <View className="flex-row items-center gap-4">
                {/* Kadın */}
                <View className="items-center">
                  <View className="flex-row items-center mb-1">
                    <Ionicons name="female" size={20} color="#21BBD5" />
                    <Text className="px-1 text-white text-lg font-semibold">
                      {femaleCount}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-sm font-medium">
                    %
                    {femaleCount > 0 && capacity > 0
                      ? Math.round((femaleCount / capacity) * 100)
                      : 0}
                  </Text>
                </View>

                {/* Erkek */}
                <View className="items-center">
                  <View className="flex-row items-center mb-1">
                    <Ionicons name="male" size={20} color="#21BBD5" />
                    <Text className="px-1 text-white text-lg font-semibold">
                      {maleCount}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-sm font-medium">
                    %
                    {maleCount > 0 && capacity > 0
                      ? Math.round((maleCount / capacity) * 100)
                      : 0}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Menü Grid */}
        <View className="mx-6 mb-6">
          <View className="flex-row flex-wrap justify-between">
            {menuItems.map((item, index) => (
              <MenuCard
                key={index}
                title={item.title}
                icon={item.icon}
                onPress={() => handleMenuPress(item.title)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="admin" activeTab="home" />
    </View>
  );
}
