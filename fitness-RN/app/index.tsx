import React from "react";
import { View } from "react-native";
import { Text } from "@/components/Text";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";

export default function HomeScreen() {
  const handeGetStarted = () => {
    router.push("/(auth)/otp");
  };

  return (
    <View className="flex-1 bg-[#2A2C38] items-center justify-center px-6">
      <Text className="text-[#21BBD5] text-6xl font-bold text-center mb-4">
        DidPoolFit
      </Text>

      <Text className="text-white text-[14px] font-medium mb-8">
        Everybody Can Train
      </Text>
      <View className="absolute bottom-12 left-6 right-6">
        <GradientButton title="Başla" onPress={handeGetStarted} />
      </View>
    </View>
  );
}
