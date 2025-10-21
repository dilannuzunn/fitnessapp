import React from "react";
import { TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

interface MenuCardProps {
  title: string;
  icon: string;
  onPress?: () => void;
}

export default function MenuCard({ title, icon, onPress }: MenuCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        width: "48%",
        height: 120,
        borderRadius: 16,
        marginBottom: 16,
        overflow: "hidden",
      }}
    >
      <LinearGradient
        colors={["#17B9FF", "#0D398B"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flex: 1,
          padding: 24,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons
          name={icon as any}
          size={32}
          color="#FFFFFF"
          style={{ marginBottom: 12 }}
        />
        <Text
          style={{
            color: "#FFFFFF",
            textAlign: "center",
            fontSize: 14,
            fontWeight: "500",
            lineHeight: 20,
          }}
        >
          {title}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}
