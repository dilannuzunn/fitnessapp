import React, { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "@/components/TextInput";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { useUserProfileStore } from "@/store/userProfileStore";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { memberProfileService } from "@/services/member/memberProfileService";
import { authService } from "@/services/auth/authService";

export default function OTPScreen() {
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { updateProfile } = useUserProfileStore();
  const { setUser, setRole, setProfileComplete } = useAuthStore();

  const isValidEmail = (emailStr: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailStr);
  };

  const handleSendOTP = async () => {
    if (!isValidEmail(email)) {
      Alert.alert("Hata", "Geçerli bir email adresi girin");
      return;
    }

    console.log("🔄 Doğrulama kodu gönderiliyor:", email);
    setIsLoading(true);
    try {
      // Backend'e doğrulama kodu gönder
      console.log(
        "📡 API çağrısı yapılıyor: http://10.0.2.2:5000/api/DogrulamaKodlari/kod-gonder"
      );
      const response = await fetch(
        "http://10.0.2.2:5000/api/DogrulamaKodlari/kod-gonder",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email }),
        }
      );

      console.log("📡 Response status:", response.status);
      const data = await response.json();
      console.log("📦 Response data:", data);

      if (!response.ok) {
        Alert.alert("Hata", data.message || "Kod gönderimi başarısız");
        setIsLoading(false);
        return;
      }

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
        Alert.alert("Başarılı", data.message || "Doğrulama kodu gönderildi");
      }
    } catch (error) {
      console.error("🚨 API Hata:", error);
      Alert.alert(
        "Hata",
        `Bağlantı sorunu: ${error.message || "Bilinmeyen hata"}`
      );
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
        console.log("🔍 OTP doğrulama isteği gönderiliyor:", {
          Email: email,
          Code: otpCode,
        });

        const response = await fetch(
          "http://10.0.2.2:5000/api/DogrulamaKodlari/kod-dogrula",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ Email: email, Code: otpCode }),
          }
        );

        console.log("📡 Response status:", response.status);

        const data = await response.json();
        console.log("📦 Response data:", data);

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
        if (user.rol === "admin") {
          console.log("🔵 Admin rolü tespit edildi, işlemler başlıyor...");

          await setProfileComplete(true);
          console.log("✅ setProfileComplete(true) tamamlandı");

          updateProfile({
            name: `${user.ad} ${user.soyad}`,
            email: user.email,
          });
          console.log("✅ updateProfile tamamlandı");

          // AsyncStorage işlemlerinin tamamlanmasını bekle
          await new Promise((resolve) => setTimeout(resolve, 300));
          console.log("✅ AsyncStorage bekleme tamamlandı");

          console.log(
            "🚀 Admin sayfasına yönlendiriliyor: /(main)/(tabs)/admin"
          );
          router.replace("/(main)/(tabs)/admin");
          console.log("✅ router.replace çağrıldı");
        } else if (user.rol === "antrenor") {
          await setProfileComplete(true);
          updateProfile({
            name: `${user.ad} ${user.soyad}`,
            email: user.email,
          });

          // AsyncStorage işlemlerinin tamamlanmasını bekle
          await new Promise((resolve) => setTimeout(resolve, 300));

          console.log("✅ Antrenör girişi tamamlandı, yönlendiriliyor...");
          router.replace("/(main)/(tabs)/trainer");
        } else if (user.rol === "member" || user.rol === "uye") {
          // Üye için backend'den profil tamamlanmışlığını kontrol et
          console.log("🔍 Üye profil durumu kontrol ediliyor...");

          // Profil bilgilerini güncelle
          updateProfile({
            name: `${user.ad} ${user.soyad}`,
            email: user.email,
          });

          try {
            // Backend'den profil tamamlanmışlığını kontrol et
            const isComplete = await memberProfileService.isProfileComplete();

            await setProfileComplete(isComplete);

            // AsyncStorage işlemlerinin tamamlanmasını bekle
            await new Promise((resolve) => setTimeout(resolve, 300));

            console.log(
              `✅ Üye girişi tamamlandı, profil complete: ${isComplete}`
            );

            if (isComplete) {
              router.replace("/(main)/(tabs)/member");
            } else {
              router.replace("/(auth)/completeProfile");
            }
          } catch (profileError) {
            console.error("Profil kontrolü hatası:", profileError);
            // Hata durumunda profil tamamlama ekranına yönlendir
            await setProfileComplete(false);
            router.replace("/(auth)/completeProfile");
          }
        } else {
          console.error("❌ Bilinmeyen rol:", user.rol);
          Alert.alert("Hata", "Bilinmeyen kullanıcı rolü");
        }
      } catch (error: any) {
        console.error("🚨 API Hata:", error);
        Alert.alert(
          "Hata",
          "Geçersiz kod. Test kodu: 111111 (Backend test modunda sadece bu kodu kabul ediyor)"
        );
        setIsLoading(false);
        return;
      }
    } catch (error) {
      console.error("🚨 Bağlantı Hatası:", error);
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
          admin mail: demir.taha13@outlook.com {"\n"} üye mail:
          dilarakahramnn@gmail.com {"\n"} antrenör mail: dilan2@example.com
        </Text>
      </View>
    </View>
  );
}
