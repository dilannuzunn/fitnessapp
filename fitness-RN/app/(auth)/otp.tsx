import React, { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { useMemberStorage } from "@/context/MemberStorageContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { Ionicons } from "@expo/vector-icons";
import { authService } from "@/services/authService";

export default function OTPScreen() {
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { getMemberByEmail } = useMemberStorage();
  const { setProfileFromMember, updateProfile } = useUserProfile();

  const isValidEmail = (emailStr: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailStr);
  };

  const handleSendOTP = async () => {
    if (!isValidEmail(email)) {
      Alert.alert("Hata", "Geçerli bir email adresi girin");
      return;
    }

    setIsLoading(true);
    try {
      // Direkt kod gönder (şimdilik user exist kontrolü yapmadan)
      const result = await authService.sendCode(email);

      if (result.success) {
        setShowOTP(true);
        console.log("ShowOTP set to true");
        Alert.alert("Başarılı", "Doğrulama kodu email adresinize gönderildi");
      } else {
        Alert.alert("Hata", result.message || "Kod gönderilemedi");
      }
    } catch (error) {
      Alert.alert("Hata", "Bağlantı sorunu oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otpCode.length < 6) {
      Alert.alert("Hata", "6 haneli doğrulama kodunu girin");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.verifyCode(email, otpCode);

      if (result.success) {
        if (result.user) {
          // Kullanıcı profil bilgilerini kaydet
          updateProfile({
            name: `${result.user.ad} ${result.user.soyad}`,
            email: result.user.email,
          });

          // Rol'e göre yönlendir
          switch (result.user.rol.toLowerCase()) {
            case "trainer":
            case "antrenor":
              router.replace("/(main)/(tabs)/trainer");
              break;
            case "admin":
              router.replace("/(main)/(tabs)/admin");
              break;
            case "member":
            case "uye":
              // Üye için ek profil kontrolü
              const existingMember = getMemberByEmail(email);
              if (existingMember) {
                setProfileFromMember(existingMember);
              }
              router.replace("/(main)/(tabs)/member");
              break;
            default:
              router.replace("/(main)/(tabs)/member");
          }
        } else {
          // User bilgisi yoksa varsayılan olarak member paneline yönlendir
          updateProfile({
            name: "Kullanıcı",
            email: email,
          });
          router.replace("/(main)/(tabs)/member");
        }

        Alert.alert("Başarılı", "Giriş başarılı!");
      } else {
        Alert.alert("Hata", result.message || "Doğrulama başarısız");
      }
    } catch (error) {
      Alert.alert("Hata", "Bağlantı sorunu oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  console.log("Current showOTP state:", showOTP);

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
              disabled={isLoading}
            />
          </View>
        )}
      </View>

      {showOTP && (
        <View className="mb-6">
          <Text className="text-white text-sm font-semibold mb-2">
            {email} adresine gönderilen 6 haneli kodu girin
          </Text>
          <View className="flex-row items-center bg-[#161818] rounded-lg border border-[#4A4D5A] px-4">
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color="#21BBD5"
            />
            <TextInput
              className="flex-1 text-white p-3 ml-2 text-center tracking-widest text-lg"
              placeholder="_ _ _ _ _ _"
              placeholderTextColor="#8E8E93"
              value={otpCode}
              onChangeText={setOtpCode}
              keyboardType="numeric"
              maxLength={6}
            />
          </View>

          <View className="mt-4">
            <GradientButton
              title="Doğrula"
              onPress={handleVerifyOTP}
              disabled={isLoading}
            />
          </View>

          <TouchableOpacity onPress={() => setShowOTP(false)} className="mt-4">
            <Text className="text-[#21BBD5] text-center">
              Email adresini değiştir
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Test bilgileri */}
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
