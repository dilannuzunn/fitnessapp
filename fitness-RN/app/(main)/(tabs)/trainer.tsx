import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import MenuCard from "@/components/MenuCard";
import { LinearGradient } from "expo-linear-gradient";

export default function TrainerScreen() {
  const menuItems = [
    { title: "Salon\nDetayları", icon: "card-outline" },
    { title: "Antrenman Takibi", icon: "fitness-outline" },
    { title: "Randevular", icon: "calendar-outline" },
    { title: "Grup Dersleri", icon: "people-circle-outline" },
    { title: "Özel Dersler", icon: "person-outline" },
    { title: "MyQR", icon: "qr-code-outline" },
  ];

  const handleTabPress = (tab: string) => {
    console.log("Tab pressed:", tab);
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="DIDPOOLFIT" showBackButton={true} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Kullanıcı Profil Kartı */}
        <View className="mx-6 mt-6 mb-8">
          <View className="bg-[#3A3D4A] rounded-2xl p-6 flex-row items-center">
            {/* Avatar */}
            <View className="w-16 h-16 rounded-full mr-4 overflow-hidden">
              <LinearGradient
                colors={["#FB923C", "#EF4444"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="flex-1 items-center justify-center"
              >
                <Text className="text-white text-lg font-bold">MR</Text>
              </LinearGradient>
            </View>

            {/* Kullanıcı Bilgileri */}
            <View className="flex-1">
              <Text className="text-white text-lg font-semibold mb-1">
                Masi Ramezanzade
              </Text>
              <Text className="text-gray-400 text-sm">Üyelik Paket Adı</Text>
            </View>

            {/* Düzenle Butonu */}
            <TouchableOpacity className="bg-[#6366F1] px-6 py-2 rounded-full">
              <Text className="text-white text-sm font-medium">Düzenle</Text>
            </TouchableOpacity>
          </View>

          {/* İstatistikler */}
          <View className="flex-row mt-6 space-x-4">
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">180cm</Text>
              <Text className="text-gray-400 text-sm">Boy</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">65kg</Text>
              <Text className="text-gray-400 text-sm">Kilo</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">22yo</Text>
              <Text className="text-gray-400 text-sm">Yaş</Text>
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
                onPress={() => console.log("Menu pressed:", item.title)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
