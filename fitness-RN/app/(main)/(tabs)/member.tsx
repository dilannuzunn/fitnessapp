import React, { useState } from "react";
import { View, TouchableOpacity, ScrollView, Image } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import MenuCard from "@/components/MenuCard";
import MemberMenu from "../member/components/MemberMenu";
import { useUserProfile } from "@/context/UserProfileContext";
import { router } from "expo-router";

export default function MemberScreen() {
  const { profile } = useUserProfile();
  const [menuVisible, setMenuVisible] = useState(false);
  
  console.log("=== Member Screen Profile ===");
  console.log("Name:", profile.name);
  console.log("Package:", profile.package);
  console.log("Status:", profile.status);
  console.log("Remaining Days:", profile.remainingDays);
  console.log("Total Visits:", profile.totalVisits);

  const menuItems = [
    {
      title: "Abonelik\nDetayları",
      icon: "card-outline",
      path: "../member/abonelik-detaylari",
    },
    {
      title: "Spor\nProgramım",
      icon: "fitness-outline",
      path: "../member/sporProgramim",
    },
    { title: "Randevular", icon: "calendar-outline", path: null },
    {
      title: "Grup Dersleri",
      icon: "people-outline",
      path: "../member/grup-dersleri",
    },
    { title: "Aktivite Takibi", icon: "analytics-outline", path: null },
    { title: "MyQR", icon: "qr-code-outline", path: null },
  ];

  const handleMenuPress = (item: any) => {
    console.log("Menu pressed:", item.title);
    console.log("Path:", item.path);
    if (item.path) {
      try {
        console.log("Attempting to navigate to:", item.path);
        // Farklı navigation yöntemleri deneyelim
        router.navigate(item.path);
        // Alternatif: router.replace(item.path);
      } catch (error) {
        console.error("Navigation error:", error);
        // Fallback olarak basit path deneyelim
        try {
          router.push("../member/sporProgramim");
        } catch (fallbackError) {
          console.error("Fallback navigation error:", fallbackError);
        }
      }
    } else {
      console.log("No path defined for this menu item");
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader 
        title="DIDPOOLFIT" 
        showBackButton={false}
        showMenuButton={true}
        onPressMenu={() => setMenuVisible(true)}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Kullanıcı Profil Kartı */}
        <View className="mx-6 mt-6 mb-8">
          <View className="bg-[#3A3D4A] rounded-2xl p-6 flex-row items-center">
            {/* Avatar */}
            <View className="w-16 h-16 rounded-full mr-4 overflow-hidden">
              <Image
                source={
                  profile.gender &&
                  (profile.gender.toLowerCase() === "kadın" ||
                    profile.gender.toLowerCase() === "woman")
                    ? require("@/assets/images/woman.png")
                    : require("@/assets/images/man.png")
                }
                className="w-16 h-16 rounded-full"
                resizeMode="cover"
              />
            </View>

            {/* Kullanıcı Bilgileri */}
            <View className="flex-1">
              <Text className="text-white text-lg font-semibold mb-1">
                {profile.name}
              </Text>
              <Text className="text-gray-400 text-sm">Üyelik Paket Adı</Text>
            </View>
          </View>

          {/* İstatistikler */}
          <View className="flex-row mt-6 space-x-4">
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {profile.height ? `${profile.height}cm` : "180cm"}
              </Text>
              <Text className="text-gray-400 text-sm">Boy</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {profile.weight ? `${profile.weight}kg` : "65kg"}
              </Text>
              <Text className="text-gray-400 text-sm">Kilo</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {profile.age ? `${profile.age}yo` : "22yo"}
              </Text>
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
                onPress={() => handleMenuPress(item)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />

      <MemberMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </View>
  );
}
