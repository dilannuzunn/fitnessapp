import React, { useState } from "react";
import { View, ScrollView, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import PageHeader from "@/components/PageHeader";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { useUserProfileStore } from "@/store/userProfileStore";
import { useAuthStore } from "@/store/authStore";

export default function CompleteProfileScreen() {
  const { updateProfile } = useUserProfileStore();
  const { setProfileComplete } = useAuthStore();

  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");

  const handleComplete = async () => {
    // Form validasyonu
    if (!weight || !height) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun");
      return;
    }

    try {
      // Profil bilgilerini kaydet
      updateProfile({
        weight,
        height,
      });

      // Profil tamamlandı olarak işaretle
      await setProfileComplete(true);

      // Ana ekrana yönlendir
      router.replace("/(main)/(tabs)/member");
    } catch (error) {
      Alert.alert("Hata", "Profil kaydedilirken bir hata oluştu");
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Profil Tamamla"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-8">
          <Text className="text-white text-center text-lg mb-2">
            Profil Bilgilerinizi Tamamlayın
          </Text>
          <Text className="text-gray-400 text-center text-sm">
            Bu bilgiler size daha iyi hizmet verebilmemiz için gereklidir
          </Text>
        </View>

        {/* Kilo ve Boy */}
        <View className="gap-4 mb-8">
          <View>
            <Text className="text-white text-md mb-3">Kilonuz (kg)</Text>
            <TextInput
              className="bg-[#3A3D4A] text-white p-4 rounded-lg border border-[#4A4D5A] w-full h-14"
              placeholder="75"
              placeholderTextColor="#8E8E93"
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              editable={true}
            />
          </View>

          <View>
            <Text className="text-white text-md mb-3">Boyunuz (cm)</Text>
            <TextInput
              className="bg-[#3A3D4A] text-white p-4 rounded-lg border border-[#4A4D5A] w-full h-14"
              placeholder="175"
              placeholderTextColor="#8E8E93"
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
              editable={true}
            />
          </View>
        </View>

        {/* Tamamla Butonu */}
        <View className="mb-6">
          <GradientButton title="Devam" onPress={handleComplete} />
        </View>
      </ScrollView>
    </View>
  );
}
