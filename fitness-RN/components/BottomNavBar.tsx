import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface BottomNavBarProps {
  activeTab?: string;
  onTabPress?: (tab: string) => void;
}

export default function BottomNavBar({
  activeTab = "home",
  onTabPress,
}: BottomNavBarProps) {
  const tabs = [
    { id: "home", icon: "home-outline", activeIcon: "home" },
    { id: "edit", icon: "create-outline", activeIcon: "create" },
    { id: "search", icon: "search", activeIcon: "search", isCenter: true },
    { id: "camera", icon: "camera-outline", activeIcon: "camera" },
    { id: "profile", icon: "person-outline", activeIcon: "person" },
  ];

  return (
    <View className="bg-[#2A2C38] h-20 flex-row items-center justify-around px-4 border-t border-[#3A3D4A]">
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          onPress={() => onTabPress?.(tab.id)}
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
                ? "#4F93FF"
                : "#8E8E93"
            }
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}
