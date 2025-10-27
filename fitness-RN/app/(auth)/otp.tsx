import React, { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { useMemberStorage } from "@/context/MemberStorageContext";
import { useUserProfile } from "@/context/UserProfileContext";

export default function OTPScreen() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const { getMemberByPhone } = useMemberStorage();
  const { setProfileFromMember } = useUserProfile();

  const handleSendOTP = () => {
    if (phoneNumber.length < 10) {
      Alert.alert("Hata", "Geçerli bir telefon numarası girin");
      return;
    }
    setShowOTP(true);
  };

  const handleVerifyOTP = () => {
    if (otpCode.length !== 4) {
      Alert.alert("Hata", "4 haneli doğrulama kodunu girin");
      return;
    }

    // OTP koduna göre yönlendirme
    switch (otpCode) {
      case "1111":
        router.push("/(main)/(tabs)/trainer");
        break;
      case "2222":
        router.push("/(main)/(tabs)/admin");
        break;
      case "3333":
        // Telefon numarasına göre üye kontrolü
        const existingMember = getMemberByPhone(phoneNumber);
        
        if (existingMember) {
          // Kayıtlı üye bulundu, profil bilgilerini aktar
          setProfileFromMember(existingMember);
          router.push("/(main)/(tabs)/member");
        } else {
          // Yeni üye, profil tamamlama sayfasına git
          router.push(`/(auth)/completeProfile?role=member&phone=${encodeURIComponent(phoneNumber)}`);
        }
        break;
      default:
        Alert.alert("Hata", "Geçersiz doğrulama kodu");
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38] px-6 pt-16 justify-center">
      <View className="mb-8">
        <Text className="text-white text-center text-md">
          Telefon numaranızı girin ve SMS ile gelen kodu doğrulayın:
        </Text>
      </View>

      <View className="mb-6">
        <Text className="text-white text-md mb-4">Telefon Numarası: </Text>
        <TextInput
          className="bg-[#161818] text-white text-xl p-4 rounded-lg border border-[#4A4D5A] w-full h-16"
          placeholder="05XX XXX XX XX"
          placeholderTextColor="#8E8E93"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          maxLength={11}
        />
        {!showOTP && (
          <View className="mt-4">
            <GradientButton title="SMS Gönder" onPress={handleSendOTP} />
          </View>
        )}
      </View>

      {/* OTP Kodu Girişi */}
      {showOTP && (
        <View className="mb-6">
          <Text className="text-white text-md mb-2">
            {phoneNumber} numarasına gönderilen 4 haneli kodu girin
          </Text>
          <TextInput
            className="bg-[#161818] text-white p-2 rounded-lg border border-[#4A4D5A] text-center text-xl w-full h-16"
            style={{ letterSpacing: 12 }}
            placeholder="_  _  _  _"
            placeholderTextColor="#8E8E93"
            value={otpCode}
            onChangeText={setOtpCode}
            keyboardType="number-pad"
            maxLength={4}
          />

          <View className="mt-6">
            <GradientButton title="Doğrula" onPress={handleVerifyOTP} />
          </View>

          <TouchableOpacity onPress={() => setShowOTP(false)} className="mt-4">
            <Text className="text-[#21BBD5] text-center text-sm">
              Telefon numarasını değiştir
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Test Kodları */}
      <View className="mt-8 p-4 bg-[#3A3D4A] rounded-lg">
        <Text className="text-white text-sm font-bold mb-2">Test Kodları:</Text>
        <Text className="text-[#21BBD5] text-xs">1111 - Antrenör Paneli</Text>
        <Text className="text-[#21BBD5] text-xs">2222 - Admin Paneli</Text>
        <Text className="text-[#21BBD5] text-xs">3333 - Üye Paneli</Text>
      </View>
    </View>
  );
}
