import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

interface RoleBasedBottomNavProps {
  role: "admin" | "trainer" | "member";
  activeTab?: string;
}

export default function RoleBasedBottomNav({
  role,
  activeTab = "home",
}: RoleBasedBottomNavProps) {
  const getTabsForRole = (userRole: string) => {
    switch (userRole) {
      case "admin":
        return [
          {
            id: "home",
            icon: "home-outline",
            activeIcon: "home",
            path: "/(main)/(tabs)/admin",
          },
          {
            id: "members",
            icon: "people-outline",
            activeIcon: "people",
            path: "/(main)/admin/tum-uyeler",
          },
          {
            id: "qr",
            icon: "qr-code-outline",
            activeIcon: "qr-code",
            isCenter: true,
            path: "/(main)/admin/qrAdmin",
          },
          {
            id: "trainers",
            icon: "fitness-outline",
            activeIcon: "fitness",
            path: "/(main)/admin/tum-antrenorler",
          },
          {
            id: "movements",
            icon: "trending-up-outline",
            activeIcon: "trending-up",
            path: "/(main)/admin/hareketler",
          },
        ];

      case "trainer":
        return [
          {
            id: "home",
            icon: "home-outline",
            activeIcon: "home",
            path: "/(main)/(tabs)/trainer",
          },
          {
            id: "program",
            icon: "fitness-outline",
            activeIcon: "fitness",
            path: "/(main)/trainer/antrenman-takibi",
          },
          {
            id: "search",
            icon: "search",
            activeIcon: "search",
            isCenter: true,
            path: "/(main)/trainer/qr-kod",
          },
          {
            id: "calendar",
            icon: "calendar-outline",
            activeIcon: "calendar",
            path: "/(main)/trainer/hazir-programlar",
          },
          {
            id: "profile",
            icon: "person-outline",
            activeIcon: "person",
            path: "/(main)/trainer/hocaprofil",
          },
        ];

      case "member":
        return [
          {
            id: "home",
            icon: "home-outline",
            activeIcon: "home",
            path: "/(main)/(tabs)/member",
          },
          {
            id: "program",
            icon: "fitness-outline",
            activeIcon: "fitness",
            path: "/(main)/shared/spor-programim",
          },
          {
            id: "search",
            icon: "search",
            activeIcon: "search",
            isCenter: true,
          },
          {
            id: "activity",
            icon: "analytics-outline",
            activeIcon: "analytics",
            path: "/(main)/member/antrenmanHareketleri",
          },
          {
            id: "profile",
            icon: "person-outline",
            activeIcon: "person",
            path: "/(main)/member/uyeProfili",
          },
        ];

      default:
        return [];
    }
  };

  const tabs = getTabsForRole(role);

  const handleTabPress = (tab: any) => {
    if (tab.isCenter && role === "admin") {
      router.push("/(main)/admin/qrAdmin");
    } else if (tab.isCenter && role === "trainer") {
      router.push("/(main)/trainer/qr-kod");
    } else if (tab.isCenter) {
      console.log("Search pressed");
    } else if (tab.path) {
      router.push(tab.path);
    }
  };

  return (
    <View className="bg-[#2A2C38] h-20 flex-row items-center justify-around px-4 border-t border-[#3A3D4A]">
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          onPress={() => handleTabPress(tab)}
          className={`p-3 ${
            tab.isCenter
              ? "bg-[#4F93FF] rounded-full w-14 h-14 items-center justify-center"
              : "items-center justify-center"
          }`}
        >
          <Ionicons
            name={(activeTab === tab.id ? tab.activeIcon : tab.icon) as any}
            size={tab.isCenter ? 28 : 24}
            color={
              tab.isCenter
                ? "#FFFFFF"
                : activeTab === tab.id
                ? "#21BBD5"
                : "#9CA3AF"
            }
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}
