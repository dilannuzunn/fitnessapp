import React, { useEffect, useState } from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import GradientButton from "@/components/GradientButton";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";

export default function HomeScreen() {
  const { user, role, isProfileComplete, loadStoredAuth, clearAuth } =
    useAuthStore();
  const [isChecking, setIsChecking] = useState(true);
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    checkAuthAndRedirect();
  }, []);

  const checkAuthAndRedirect = async () => {
    try {
      console.log("🔄 Checking auth...");
      // AsyncStorage'dan auth bilgilerini yükle
      await loadStoredAuth();
      console.log("✅ Auth loaded");

      // State'i kontrol et
      const currentUser = useAuthStore.getState().user;
      const currentRole = useAuthStore.getState().role;
      console.log("📊 Current user:", currentUser);
      console.log("📊 Current role:", currentRole);

      setIsChecking(false);
    } catch (error) {
      console.error("❌ Auth check error:", error);
      setIsChecking(false);
    }
  };

  useEffect(() => {
    if (!isChecking && !hasRedirected && user && role) {
      // Kullanıcı giriş yapmışsa direkt yönlendir
      console.log("🚀 Redirecting user with role:", role);
      setHasRedirected(true);

      if (role === "admin") {
        router.replace("/(main)/(tabs)/admin");
      } else if (role === "trainer" || role === "antrenor") {
        router.replace("/(main)/(tabs)/trainer");
      } else if (role === "member" || role === "uye") {
        if (isProfileComplete) {
          router.replace("/(main)/(tabs)/member");
        } else {
          router.replace("/(auth)/completeProfile");
        }
      }
    } else if (!isChecking && !user) {
      console.log("👤 No user found, showing welcome screen");
    }
  }, [isChecking, user, role, isProfileComplete, hasRedirected]);

  const handleGetStarted = () => {
    router.push("/(auth)/otp");
  };

  const handleClearStorage = async () => {
    await clearAuth();
    console.log("🧹 AsyncStorage temizlendi, yeniden giriş yap");
    setIsChecking(true);
    setHasRedirected(false);
    // Sayfayı yeniden yükle
    await checkAuthAndRedirect();
  };

  // Auth kontrol edilirken veya giriş yapmış kullanıcı için boş ekran
  if (isChecking || hasRedirected) {
    return <View className="flex-1 bg-[#2A2C38]" />;
  }

  // Giriş yapmamış kullanıcıya welcome ekranı
  return (
    <View className="flex-1 bg-[#2A2C38] items-center justify-center px-6">
      <Text className="text-[#21BBD5] text-6xl font-bold text-center mb-4">
        DidPoolFit
      </Text>

      <Text className="text-white text-[14px] font-medium mb-8">
        Everybody Can Train
      </Text>

      {/* Test için: Temizleme butonu */}
      <TouchableOpacity
        onPress={handleClearStorage}
        className="mb-4 px-6 py-3 bg-red-600 rounded-lg"
      >
        <Text className="text-white font-semibold">
          🧹 Önbelleği Temizle (Test)
        </Text>
      </TouchableOpacity>

      <View className="absolute bottom-12 left-6 right-6">
        <GradientButton title="Başla" onPress={handleGetStarted} />
      </View>
    </View>
  );
}
