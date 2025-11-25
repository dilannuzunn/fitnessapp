import React, { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { useMemberStorage } from "@/context/MemberStorageContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { Ionicons } from "@expo/vector-icons";

export default function OTPScreen() {
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const { getMemberByEmail } = useMemberStorage();
  const { setProfileFromMember } = useUserProfile();

  const isValidEmail = (emailStr: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailStr);
  };

  const handleSendOTP = () => {
    if (!isValidEmail(email)) {
      Alert.alert("Hata", "Geçerli bir email adresi girin");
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
        // Email'e göre üye kontrolü
        const existingMember = getMemberByEmail(email);

        console.log("=== OTP Code 3333 ===");
        console.log("Email searched:", email);
        console.log("Member found:", existingMember);
        console.log("Member package:", existingMember?.package);

        if (existingMember) {
          // Kayıtlı üye bulundu, profil bilgilerini aktar
          setProfileFromMember(existingMember);
          console.log("setProfileFromMember called with:", existingMember);
          router.push("/(main)/(tabs)/member");
        } else {
          // Yeni üye, profil tamamlama sayfasına git
          router.push(
            `/(auth)/completeProfile?role=member&email=${encodeURIComponent(
              email
            )}`
          );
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
          Email adresinizi girin ve kod ile doğrulayın:
        </Text>
      </View>

      <View className="mb-6">
        {/* Email Input */}
        <View className="mb-4">
          <Text className="text-white text-sm font-semibold mb-2">Email</Text>
          <View className="flex-row items-center bg-[#161818] rounded-lg border border-[#4A4D5A] px-4">
            <Ionicons name="mail-outline" size={20} color="#21BBD5" />
            <TextInput
              className="flex-1 text-white p-3 ml-2"
              placeholder="example@email.com"
              placeholderTextColor="#8E8E93"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        {!showOTP && (
          <View className="mt-4">
            <GradientButton
              title="Doğrulama Kodu Gönder"
              onPress={handleSendOTP}
            />
          </View>
        )}
      </View>

      {/* OTP Kodu Girişi */}
      {showOTP && (
        <View className="mb-6">
          <Text className="text-white text-md mb-2">
            {email} adresine gönderilen 4 haneli kodu girin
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
              Email adresini değiştir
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
        <Text className="text-white/50 text-xs mt-3">
          Test Üye: dilarakahramnn@gmail.com
        </Text>
      </View>
    </View>
  );
}
