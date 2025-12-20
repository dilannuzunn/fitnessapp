import React, { useState } from "react";
import { View, ScrollView, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import PageHeader from "@/components/PageHeader";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { memberProfileService } from "@/services/member/memberProfileService";
import { useAuthStore } from "@/store/authStore";

export default function CompleteProfileScreen() {
  const { setProfileComplete } = useAuthStore();

  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    // Form validasyonu
    if (!weight || !height) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun");
      return;
    }

    // Sayısal değer kontrolü
    const weightNum = parseFloat(weight);
    const heightNum = parseInt(height);

    if (isNaN(weightNum) || weightNum <= 0) {
      Alert.alert("Hata", "Geçerli bir kilo değeri giriniz");
      return;
    }

    if (isNaN(heightNum) || heightNum <= 0) {
      Alert.alert("Hata", "Geçerli bir boy değeri giriniz");
      return;
    }

    try {
      setLoading(true);
      console.log("=== İlk Ölçüm Kaydetme ===");
      console.log("Kilo:", weightNum);
      console.log("Boy:", heightNum);

      // İlk ölçüm endpoint'ini kullan
      await memberProfileService.addFirstMeasurement(heightNum, weightNum);

      console.log("İlk ölçüm başarıyla kaydedildi");

      // Profil tamamlandı olarak işaretle
      await setProfileComplete(true);

      // Başarı mesajı
      Alert.alert("Başarılı", "Profil bilgileriniz kaydedildi", [
        {
          text: "Tamam",
          onPress: () => router.replace("/(main)/(tabs)/member"),
        },
      ]);
    } catch (error: any) {
      console.error("Profil kaydetme hatası:", error);

      // Hata mesajını kontrol et
      if (error?.message?.includes("ilk ölçüm zaten girilmiş")) {
        // Profil zaten tamamlanmış, durumu güncelle
        await setProfileComplete(true);
        
        Alert.alert("Bilgi", "Profil bilgileriniz zaten kaydedilmiş", [
          {
            text: "Tamam",
            onPress: () => router.replace("/(main)/(tabs)/member"),
          },
        ]);
      } else {
        Alert.alert("Hata", "Profil kaydedilirken bir hata oluştu");
      }
    } finally {
      setLoading(false);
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
              placeholder="75.5"
              placeholderTextColor="#8E8E93"
              value={weight}
              onChangeText={(text) => {
                // Sadece sayı ve nokta girişine izin ver
                const cleaned = text.replace(/[^0-9.]/g, "");
                const parts = cleaned.split(".");
                // Birden fazla nokta varsa sadece ilkini tut
                const formatted =
                  parts.length > 2
                    ? parts[0] + "." + parts.slice(1).join("")
                    : cleaned;
                setWeight(formatted);
              }}
              keyboardType="decimal-pad"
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
              onChangeText={(text) => {
                // Sadece sayı girişine izin ver
                const cleaned = text.replace(/[^0-9]/g, "");
                setHeight(cleaned);
              }}
              keyboardType="number-pad"
              editable={true}
            />
          </View>
        </View>

        {/* Tamamla Butonu */}
        <View className="mb-6">
          <GradientButton
            title={loading ? "Kaydediliyor..." : "Devam"}
            onPress={handleComplete}
            disabled={loading}
          />
        </View>
      </ScrollView>
    </View>
  );
}
