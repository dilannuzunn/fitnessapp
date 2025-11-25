import React, { useState } from "react";
import { View, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import PageHeader from "@/components/PageHeader";
import GradientButton from "@/components/GradientButton";
import { router, useLocalSearchParams } from "expo-router";
import { useUserProfile } from "@/context/UserProfileContext";

export default function CompleteProfileScreen() {
  const { role, phone, email } = useLocalSearchParams<{
    role: string;
    phone?: string;
    email?: string;
  }>();
  const { updateProfile } = useUserProfile();
  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");

  const handleBirthDateChange = (text: string) => {
    const numericOnly = text.replace(/[^0-9]/g, "");
    let formatted = numericOnly;

    // Otomatik "/" ekleme
    if (numericOnly.length >= 2) {
      formatted = numericOnly.slice(0, 2) + "/" + numericOnly.slice(2);
    }
    if (numericOnly.length >= 4) {
      formatted =
        numericOnly.slice(0, 2) +
        "/" +
        numericOnly.slice(2, 4) +
        "/" +
        numericOnly.slice(4, 8);
    }

    setBirthDate(formatted);
  };
  const handleComplete = () => {
    // Form validasyonu
    if (!weight || !height) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun");
      return;
    }

    // Profil bilgilerini context'e kaydet
    updateProfile({
      gender,
      birthDate,
      weight,
      height,
      phone: phone,
      email: email,
    });

    // Profil tamamlama işlemi
    console.log("Profile completed:", { gender, birthDate, weight, height });

    // Rol'e göre yönlendirme
    if (role === "trainer") {
      router.push("/(main)/(tabs)/trainer");
    } else if (role === "admin") {
      router.push("/(main)/(tabs)/admin");
    } else {
      router.push("/(main)/(tabs)/member");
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
          <View className="flex-1">
            <Text className="text-white text-md mb-3">Kilonuz (kg)</Text>
            <TextInput
              className="bg-[#3A3D4A] text-white p-4 rounded-lg border border-[#4A4D5A] w-full h-14"
              placeholder="75"
              placeholderTextColor="#8E8E93"
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
            />
          </View>

          <View className="flex-1">
            <Text className="text-white text-md mb-3">Boyunuz (cm)</Text>
            <TextInput
              className="bg-[#3A3D4A] text-white p-4 rounded-lg border border-[#4A4D5A] w-full h-14"
              placeholder="175"
              placeholderTextColor="#8E8E93"
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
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
