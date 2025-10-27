import React, { useState } from "react";
import { View, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import PageHeader from "@/components/PageHeader";
import GradientButton from "@/components/GradientButton";
import { router, useLocalSearchParams } from "expo-router";
import { useUserProfile } from "@/context/UserProfileContext";

export default function CompleteProfileScreen() {
  const { role, phone } = useLocalSearchParams<{ role: string; phone?: string }>();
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
    if (!gender || !birthDate || !weight || !height) {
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

        {/* Cinsiyet Seçimi */}
        <View className="mb-6">
          <Text className="text-white text-md mb-3">Cinsiyetinizi Seçin</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => setGender("erkek")}
              className={`flex-1 p-4 rounded-lg border ${
                gender === "erkek"
                  ? "bg-[#21BBD5] border-[#21BBD5]"
                  : "bg-[#3A3D4A] border-[#4A4D5A]"
              }`}
            >
              <Text
                className={`text-center font-medium ${
                  gender === "erkek" ? "text-white" : "text-gray-300"
                }`}
              >
                Erkek
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setGender("kadın")}
              className={`flex-1 p-4 rounded-lg border ${
                gender === "kadın"
                  ? "bg-[#21BBD5] border-[#21BBD5]"
                  : "bg-[#3A3D4A] border-[#4A4D5A]"
              }`}
            >
              <Text
                className={`text-center font-medium ${
                  gender === "kadın" ? "text-white" : "text-gray-300"
                }`}
              >
                Kadın
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Doğum Tarihi */}
        <View className="mb-6">
          <Text className="text-white text-md mb-3">Doğum Tarihi</Text>
          <TextInput
            className="bg-[#3A3D4A] text-white p-4 rounded-lg border border-[#4A4D5A] w-full h-14"
            placeholder="GG/AA/YYYY"
            placeholderTextColor="#8E8E93"
            value={birthDate}
            onChangeText={handleBirthDateChange}
            keyboardType="numeric"
            maxLength={10}
          />
        </View>

        {/* Kilo ve Boy */}
        <View className="flex-row gap-3 mb-8">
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
