import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import MenuCard from "@/components/MenuCard";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";

export default function AdminScreen() {
  const { clearAuth } = useAuthStore();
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
        <View className="mx-6 mt-6 mb-8"></View>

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
