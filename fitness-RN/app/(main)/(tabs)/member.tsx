import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import MenuCard from "@/components/MenuCard";
import MemberMenu from "../member/components/MemberMenu";
import { useMemberProfileStore } from "@/store/member/memberProfileStore";
import { gymActivityService } from "@/services/member/gymActivityService";
import { router } from "expo-router";

export default function MemberScreen() {
  const { profile, loading, loadProfile } = useMemberProfileStore();
  const [menuVisible, setMenuVisible] = useState(false);
  const [femaleCount, setFemaleCount] = useState(0);
  const [maleCount, setMaleCount] = useState(0);
  const [capacity, setCapacity] = useState(100);

  useEffect(() => {
    loadProfile();
    loadGymActivity();
  }, []);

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

  console.log("=== Member Screen Profile ===");
  console.log("Name:", profile.name);
  console.log("Package:", profile.package);
  console.log("Status:", profile.status);
  console.log("Remaining Days:", profile.remainingDays);
  console.log("Total Visits:", profile.totalVisits);
  console.log("Height:", profile.height);
  console.log("Weight:", profile.weight);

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
    {
      title: "Randevular",
      icon: "calendar-outline",
      path: "../member/randevularim",
    },
    {
      title: "Grup Dersleri",
      icon: "people-outline",
      path: "../member/grup-dersleri",
    },
    {
      title: "Aktivite Takibi",
      icon: "analytics-outline",
      path: "../member/antrenmanHareketleri",
    },
    { title: "MyQR", icon: "qr-code-outline", path: "../member/myqr" },
  ];

  const handleMenuPress = (item: any) => {
    console.log("Menu pressed:", item.title);
    console.log("Path:", item.path);
    if (item.path) {
      try {
        console.log("Attempting to navigate to:", item.path);
        router.push(item.path);
      } catch (error) {
        console.error("Navigation error:", error);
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

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#21BBD5" />
          <Text className="text-gray-400 mt-4">Profil yükleniyor...</Text>
        </View>
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Aktif Üye Sayısı */}
          <View className="mx-6">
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
                      {capacity > 0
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
                      {capacity > 0
                        ? Math.round((maleCount / capacity) * 100)
                        : 0}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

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
                  {profile.name || "Üye"}
                </Text>
                <Text className="text-blue-200 text-md">
                  Paket Adı: {profile.package || "Paket Yok"}
                </Text>
              </View>
            </View>

            {/* İstatistikler */}
            <View className="flex-row mt-6 space-x-4">
              <View className="flex-1 items-center">
                <Text className="text-white text-2xl font-bold">
                  {profile.height && !isNaN(Number(profile.height))
                    ? `${profile.height}cm`
                    : "-"}
                </Text>
                <Text className="text-gray-400 text-sm">Boy</Text>
              </View>
              <View className="flex-1 items-center">
                <Text className="text-white text-2xl font-bold">
                  {profile.weight && !isNaN(Number(profile.weight))
                    ? `${profile.weight}kg`
                    : "-"}
                </Text>
                <Text className="text-gray-400 text-sm">Kilo</Text>
              </View>
              <View className="flex-1 items-center">
                <Text className="text-white text-2xl font-bold">
                  {profile.age && !isNaN(Number(profile.age))
                    ? `${profile.age}yo`
                    : "-"}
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
      )}

      <RoleBasedBottomNav role="member" activeTab="home" />

      <MemberMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </View>
  );
}
