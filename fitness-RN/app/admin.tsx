import React from "react";
import { View, ScrollView } from "react-native";
import PageHeader from "@/components/PageHeader";
import BottomNavBar from "@/components/BottomNavBar";
import MenuCard from "@/components/MenuCard";

export default function AdminScreen() {
  const menuItems = [
    { title: "Salon\nBilgileri", icon: "business-outline" },
    { title: "Salon\nPaketleri", icon: "pricetag-outline" },
    { title: "Tüm Üyeler", icon: "people-outline" },
    { title: "Tüm antrenörler", icon: "people-outline" },
    { title: "QR girişi", icon: "qr-code-outline" },
    { title: "Özel Dersler", icon: "person-outline" },
    { title: "Grup Dersleri", icon: "people-circle-outline" },
    { title: "Kupon Yönetimi", icon: "ticket-outline" },
  ];

  const handleTabPress = (tab: string) => {
    console.log("Tab pressed:", tab);
  };

  const handleMenuPress = (title: string) => {
    console.log("Menu pressed:", title);
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Admin Panel" showBackButton={true} />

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

      <BottomNavBar activeTab="home" onTabPress={handleTabPress} />
    </View>
  );
}
