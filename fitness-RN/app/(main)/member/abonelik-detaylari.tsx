import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import GradientButton from "@/components/GradientButton";
import { useUserProfileStore } from "@/store/userProfileStore";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  abonelikDetaylariService,
  type UyeAbonelikDetay,
} from "@/services/member/abonelikDetaylariService";

export default function AbonelikDetaylariScreen() {
  const updateProfile = useUserProfileStore((state) => state.updateProfile);
  const [abonelikDetay, setAbonelikDetay] = useState<UyeAbonelikDetay | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Backend'den veri yükle
  useEffect(() => {
    loadAbonelikDetay();
  }, []);

  const loadAbonelikDetay = async () => {
    try {
      setLoading(true);
      setError(null);

      // Backend'den abonelik detaylarını getir
      const data = await abonelikDetaylariService.getAbonelikDetay();
      setAbonelikDetay(data);

      // UserStore'u güncelle
      updateProfile({
        name: data.fullName,
        remainingDays: data.remainingDays,
        totalVisits: data.visitCount,
        status: data.status,
      });
    } catch (err) {
      console.error("Error loading abonelik detay:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Abonelik detayları yüklenirken hata oluştu"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradePackage = () => {
    router.push("/(main)/member/salon-paketleri");
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "aktif":
        return "bg-green-500";
      case "askıda":
        return "bg-yellow-500";
      case "süresi dolmuş":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getRemainingDaysColor = (days: number) => {
    if (days > 7) return "text-green-400";
    if (days > 3) return "text-yellow-400";
    return "text-red-400";
  };

  // Loading durumunda spinner göster
  if (loading) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader
          title="Abonelik Detayları"
          showBackButton={true}
          showMenuButton={false}
        />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#21BBD5" />
          <Text className="text-gray-400 mt-4">Yükleniyor...</Text>
        </View>
      </View>
    );
  }

  // Hata durumunda uyarı göster
  if (error) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader
          title="Abonelik Detayları"
          showBackButton={true}
          showMenuButton={false}
        />
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text className="text-red-400 text-lg font-semibold mt-6 mb-3 text-center">
            {error}
          </Text>
          <GradientButton
            title="Tekrar Yükle"
            onPress={loadAbonelikDetay}
            size="md"
            className="mt-6"
          />
        </View>
        <RoleBasedBottomNav role="member" activeTab="home" />
      </View>
    );
  }

  // Paket bulunamadı - paket seç state
  if (!abonelikDetay) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader
          title="Abonelik Detayları"
          showBackButton={true}
          showMenuButton={false}
        />
        <ScrollView
          className="flex-1 px-6 pt-8"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <View className="flex-1 items-center justify-center mt-24">
            <Ionicons name="alert-circle-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-6 mb-3 text-center px-4">
              Abonelik paketi bulunamadı
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8 mb-10 leading-6">
              Lütfen paket seçimi yapmak için aşağıdaki butona tıklayın
            </Text>
            <GradientButton
              title="Paket Seç"
              onPress={handleUpgradePackage}
              size="md"
              fullWidth={false}
              className="px-12"
            />
          </View>
        </ScrollView>
        <RoleBasedBottomNav role="member" activeTab="home" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Abonelik Detayları"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-8"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Premium Package Header */}
        <View className="mb-8 overflow-hidden rounded-2xl">
          <LinearGradient
            colors={["#21BBD5", "#17B9FF", "#0D398B"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View className="flex-row items-start justify-between">
              <View className="flex-1 px-4 mt-2">
                <Text className="text-white text-3xl font-bold">
                  {abonelikDetay.packageName}
                </Text>
                <View className="flex-row items-center mb-4">
                  <Ionicons name="time-outline" size={18} color="white" />
                  <Text className="text-white text-base ml-3 font-semibold">
                    {abonelikDetay.totalDays} Gün
                  </Text>
                </View>
                <Text className="text-white text-2xl font-bold mb-2">
                  ₺{abonelikDetay.price}
                  <Text className="text-lg opacity-80">/paket</Text>
                </Text>
              </View>
              {abonelikDetay.isPopular && (
                <View className="bg-yellow-400 px-4 py-2 rounded-full mt-2 mr-2">
                  <Text className="text-gray-900 text-xs font-bold">
                    POPÜLER
                  </Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </View>

        {/* Status Overview Cards */}
        <View className="flex-row gap-4 mb-8">
          <View className="flex-1 bg-[#3A4857] rounded-xl p-5">
            <View className="flex-row items-center mb-3">
              <Text className="text-gray-400 text-xs font-medium">
                KALAN GÜN
              </Text>
            </View>
            <Text
              className={`text-2xl font-bold ${getRemainingDaysColor(
                abonelikDetay.remainingDays
              )}`}
            >
              {abonelikDetay.remainingDays}
            </Text>
            <Text className="text-gray-500 text-xs mt-2">gün</Text>
          </View>

          <View className="flex-1 bg-[#3A4857] rounded-xl p-5">
            <View className="flex-row items-center mb-3">
              <Text className="text-gray-400 text-xs font-medium">ZİYARET</Text>
            </View>
            <Text className="text-white text-2xl font-bold">
              {abonelikDetay.visitCount}
            </Text>
            <Text className="text-gray-500 text-xs mt-2">toplam</Text>
          </View>
        </View>

        {/* Subscription Status */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-8">
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-white text-lg font-semibold">
              Abonelik Durumu
            </Text>
            <View
              className={`${getStatusColor(
                abonelikDetay.status || "Aktif"
              )} px-4 py-2 rounded-full`}
            >
              <Text className="text-white text-xs font-bold">
                {abonelikDetay.status || "Aktif"}
              </Text>
            </View>
          </View>

          <View className="flex-1">
            <View className="flex-row items-center justify-between py-4 border-b border-gray-700">
              <View className="flex-row items-center">
                <Ionicons
                  name="person-circle-outline"
                  size={20}
                  color="#21BBD5"
                />
                <Text className="text-gray-300 text-sm ml-4">Üye Adı</Text>
              </View>
              <Text className="text-white font-semibold">
                {abonelikDetay.fullName}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-4 border-b border-gray-700">
              <View className="flex-row items-center">
                <Ionicons name="card-outline" size={20} color="#21BBD5" />
                <Text className="text-gray-300 text-sm ml-4">Paket Türü</Text>
              </View>
              <Text className="text-cyan-400 font-semibold">
                {abonelikDetay.packageName}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-4 border-b border-gray-700">
              <View className="flex-row items-center">
                <Ionicons
                  name="calendar-number-outline"
                  size={20}
                  color="#21BBD5"
                />
                <Text className="text-gray-300 text-sm ml-4">Başlangıç</Text>
              </View>
              <Text className="text-white font-semibold">
                {new Date(abonelikDetay.startDate).toLocaleDateString("tr-TR")}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-4">
              <View className="flex-row items-center">
                <Ionicons
                  name="calendar-number-outline"
                  size={20}
                  color="#21BBD5"
                />
                <Text className="text-gray-300 text-sm ml-4">Bitiş</Text>
              </View>
              <Text className="text-white font-semibold">
                {new Date(abonelikDetay.endDate).toLocaleDateString("tr-TR")}
              </Text>
            </View>
          </View>
        </View>

        {/* Package Features */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-8">
          <View className="flex-row items-center mb-6">
            <Ionicons name="checkmark-circle" size={20} color="#21BBD5" />
            <Text className="text-white text-lg font-semibold ml-3">
              Paket Avantajları
            </Text>
          </View>

          <View className="gap-4">
            {abonelikDetay.features.map((feature, index) => (
              <View key={index} className="flex-row items-center">
                <View className="bg-[#21BBD5] rounded-full w-6 h-6 items-center justify-center mr-4">
                  <Ionicons name="checkmark" size={14} color="white" />
                </View>
                <Text className="text-gray-300 text-sm flex-1 leading-6">
                  {feature}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View className="gap-5 mb-8">
          <GradientButton
            title="Diğer Paketleri Görüntüle"
            onPress={handleUpgradePackage}
            size="md"
          >
            <View className="flex-row items-center">
              <Ionicons name="arrow-up-outline" size={20} color="white" />
              <Text className="text-white text-lg font-semibold ml-3">
                Diğer Paketleri Görüntüle
              </Text>
            </View>
          </GradientButton>
        </View>

        {/* Info Card */}
        <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-6 mb-8">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={24} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] font-semibold mb-2">
                Önemli Bilgi
              </Text>
              <Text className="text-gray-300 text-sm leading-6">
                Paket değişiklikleri için lütfen resepsiyonla iletişime geçin.
                Kalan gün sayınız 3'ten az ise paket yenileme işlemini
                gerçekleştirebilirsiniz.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
