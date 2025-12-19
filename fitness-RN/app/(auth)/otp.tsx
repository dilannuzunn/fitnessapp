import React, { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { useMemberStore } from "@/store/memberStore";
import { useUserProfileStore } from "@/store/userProfileStore";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function OTPScreen() {
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { members } = useMemberStore();
  const { setProfileFromMember, updateProfile } = useUserProfileStore();
  const { setUser, setRole, setProfileComplete } = useAuthStore();

  const getMemberByEmail = (emailStr: string) => {
    const normalizedEmail = emailStr.toLowerCase().trim();
    return members.find(
      (member) => member.Email?.toLowerCase() === normalizedEmail
    );
  };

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
      // AsyncStorage'dan mevcut auth bilgilerini kontrol et
      const storedEmail = await AsyncStorage.getItem("authUserEmail");
      const storedRole = await AsyncStorage.getItem("userRole");

      // Eğer bu email ile daha önce giriş yapılmışsa direkt yönlendir
      if (storedEmail?.toLowerCase() === email.toLowerCase() && storedRole) {
        // Kayıtlı kullanıcı - direkt giriş
        if (storedRole === "admin") {
          router.replace("/(main)/(tabs)/admin");
        } else if (storedRole === "trainer") {
          router.replace("/(main)/(tabs)/trainer");
        } else {
          router.replace("/(main)/(tabs)/member");
        }
        Alert.alert("Hoş Geldiniz", "Otomatik giriş yapıldı");
      } else {
        // Yeni kullanıcı - OTP ekranını göster
        setShowOTP(true);
        Alert.alert("Başarılı", "Doğrulama kodu gönderildi");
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
      // Test kodlarına göre yönlendirme
      let targetRole = "member";
      // Backend'e OTP doğrulama isteği gönder
      try {
        const response = await fetch(
          "http://localhost:5196/api/DogrulamaKodlari/kod-dogrula",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ Email: email, Code: otpCode }),
          }
        );

        const data = await response.json();

        if (!data.success) {
          Alert.alert("Hata", data.message || "Doğrulama başarısız.");
          setIsLoading(false);
          return;
        }

        // Backend'den gelen gerçek token ve kullanıcı bilgilerini kullan
        const { user } = data;
        targetRole = user.rol;

        console.log("🔐 Backend'den gelen token:", user.token);

        await setUser({
          kullanici_id: user.id.toString(),
          Ad: user.ad,
          Soyad: user.soyad,
          Email: user.email,
          rol: user.rol,
          token: user.token, // Backend'den gelen gerçek GUID token
        });

        // Token kaydedildi mi kontrol et
        const savedToken = await AsyncStorage.getItem("authToken");
        console.log("✅ AsyncStorage'a kaydedilen token:", savedToken);

        await setRole(user.rol);

        // Rol bazlı yönlendirme
        if (user.rol === "admin" || user.rol === "trainer") {
          await setProfileComplete(true);
          updateProfile({
            name: `${user.ad} ${user.soyad}`,
            email: user.email,
          });

          // AsyncStorage işlemlerinin tamamlanmasını bekle
          await new Promise((resolve) => setTimeout(resolve, 300));

          console.log(`✅ ${user.rol} girişi tamamlandı, yönlendiriliyor...`);
          router.replace("/");
        } else if (user.rol === "member" || user.rol === "uye") {
          // Üye için profil kontrolü yap
          const existingMember = getMemberByEmail(user.email);

          if (existingMember) {
            setProfileFromMember(existingMember);
            const isComplete = !!(
              existingMember.Telefon && existingMember.DogumTarihi
            );
            await setProfileComplete(isComplete);

            // AsyncStorage işlemlerinin tamamlanmasını bekle
            await new Promise((resolve) => setTimeout(resolve, 300));

            console.log(`✅ Üye girişi tamamlandı, profil complete: ${isComplete}`);
            if (isComplete) {
              router.replace("/");
            } else {
              router.replace("/(auth)/completeProfile");
            }
          } else {
            await setProfileComplete(false);
            updateProfile({
              name: `${user.ad} ${user.soyad}`,
              email: user.email,
            });

            // AsyncStorage işlemlerinin tamamlanmasını bekle
            await new Promise((resolve) => setTimeout(resolve, 300));

            console.log("✅ Yeni üye, profil tamamlama ekranına yönlendiriliyor...");
            router.replace("/(auth)/completeProfile");
          }
        } else {
          console.error("❌ Bilinmeyen rol:", user.rol);
          Alert.alert("Hata", "Bilinmeyen kullanıcı rolü");
        }
      } catch (error: any) {
        Alert.alert(
          "Hata",
          "Geçersiz kod. Test kodu: 111111 (Backend test modunda sadece bu kodu kabul ediyor)"
        );
        setIsLoading(false);
        return;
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
        <Text className="text-white text-sm font-bold mb-2">
          ⚠️ Backend Test Modu: {"\n"} Giriş yaparken tüm roller için kod :
          111111
        </Text>
        <Text className="text-white text-sm font-medium mb-2">
          admin mail: dilarakahramnn@gmail.com {"\n"} üye mail:
          dila-ra-@gmail.com
        </Text>
      </View>
    </View>
  );
}
