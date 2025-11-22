// components/CreateProgramButton.tsx
import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

interface Props {
  onPress: () => void;
}

export default function CreateProgramButton({ onPress }: Props) {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 }}>
      <TouchableOpacity 
        style={{
          borderRadius: 20,
          overflow: "hidden",
          elevation: 8,
          shadowColor: "#87CEEB",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8
        }}
        onPress={onPress}
      >
        <LinearGradient
          colors={["#87CEEB", "#5DADE2"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            padding: 24,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <View style={{
            width: 48,
            height: 48,
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: 24,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 16
          }}>
            <Ionicons name="add-circle-outline" size={28} color="white" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: "white", fontSize: 20, fontWeight: "bold" }}>
              Yeni Program Oluştur
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, marginTop: 4 }}>
              Kendi antrenman programını hazırla
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="white" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}