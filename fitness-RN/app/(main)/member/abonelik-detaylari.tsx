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
import { useMemberProfileStore } from "@/store/member/memberProfileStore";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  abonelikDetaylariService,
  type UyeAbonelikDetay,
} from "@/services/member/abonelikDetaylariService";

export default function AbonelikDetaylariScreen() {
  const { setProfile } = useMemberProfileStore();
  const { profile: memberProfile } = useMemberProfileStore();
  const [abonelikDetay, setAbonelikDetay] = useState<UyeAbonelikDetay | null>(
    null,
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
      console.log("Abonelik Detay Response:", {
        packageName: data.packageName,
        monthlyPrivateLessonHours: data.monthlyPrivateLessonHours,
        features: data.features,
      });
      setAbonelikDetay(data);

      // Paket kalan gün bilgisini store'a set et (LOCAL ONLY)
      // Kupon hediye gün bilgisi kuponlarim.tsx'de zaten store'a yazıldıysa overwrite etmeyelim
      setProfile({
        name: data.fullName,
        remainingDays: data.remainingDays, // Paket kalan gün
        totalVisits: data.visitCount,
        status: data.status,
      });
    } catch (err: any) {
      console.error("Error loading abonelik detay:", err);

      // Firebase hatası nedeniyle abonelik detayları yüklenememişse bile,
      // paket seçim işlemi başarılı olmuş olabilir - ekranı yenile
      const errorMessage = err?.message || "";
      if (
        errorMessage.includes("Firebase") ||
        errorMessage.includes("billing") ||
        errorMessage.includes("403")
      ) {
        console.log("Firebase error detected, retrying...");
        // 2 saniye sonra tekrar dene
        setTimeout(() => loadAbonelikDetay(), 2000);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Abonelik detayları yüklenirken hata oluştu",
        );
      }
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
        <View className="mb-8 overflow-hidden rounded-2xl bg-[#3A4857]">
          <View className="flex-row items-start justify-between">
            <View className="flex-1 px-4 mt-4">
              <Text className="text-white text-3xl font-semibold">
                {abonelikDetay.packageName}
              </Text>
              <View className="flex-row items-center mb-4">
                <Ionicons name="time-outline" size={18} color="cyan" />
                <Text className="text-white text-base ml-3 font-semibold">
                  {abonelikDetay.totalDays +
                    ((memberProfile?.remainingDays || 0) -
                      abonelikDetay.remainingDays)}{" "}
                  Gün
                </Text>
                {memberProfile &&
                memberProfile.remainingDays > abonelikDetay.remainingDays ? (
                  <Text className="text-green-300 text-xs ml-2 font-semibold">
                    (+
                    {memberProfile.remainingDays - abonelikDetay.remainingDays}g
                    kupon)
                  </Text>
                ) : null}
              </View>
              <Text className="text-white text-2xl font-semibold mb-4">
                ₺{abonelikDetay.price}
                <Text className="text-lg opacity-80">/paket</Text>
              </Text>
            </View>
            {abonelikDetay.isPopular && (
              <View className="bg-yellow-400 px-4 py-2 rounded-full mt-2 mr-2">
                <Text className="text-gray-900 text-xs font-semibold">
                  POPÜLER
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Status Overview Cards */}
        <View className="gap-4 mb-8">
          <View className="flex-row gap-4">
            <View className="flex-1 bg-[#3A4857] rounded-xl p-5">
              <View className="flex-row items-center mb-3">
                <Text className="text-gray-400 text-xs font-medium">
                  KALAN GÜN
                </Text>
              </View>
              <Text
                className={`text-2xl font-bold ${getRemainingDaysColor(
                  memberProfile?.remainingDays || abonelikDetay.remainingDays,
                )}`}
              >
                {memberProfile?.remainingDays ?? abonelikDetay.remainingDays}
              </Text>
              <Text className="text-gray-500 text-xs mt-2">gün</Text>
              {memberProfile &&
              memberProfile.remainingDays > abonelikDetay.remainingDays ? (
                <View className="mt-3 pt-3 border-t border-gray-600">
                  <Text className="text-yellow-300 text-xs font-semibold">
                    Orijinal: {abonelikDetay.remainingDays}g
                  </Text>
                  <Text className="text-green-300 text-xs font-semibold mt-1">
                    + Kupon:{" "}
                    {memberProfile.remainingDays - abonelikDetay.remainingDays}g
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="flex-1 bg-[#3A4857] rounded-xl p-5">
              <View className="flex-row items-center mb-3">
                <Text className="text-gray-400 text-xs font-medium">
                  ZİYARET
                </Text>
              </View>
              <Text className="text-white text-2xl font-bold">
                {abonelikDetay.visitCount}
              </Text>
              <Text className="text-gray-500 text-xs mt-2">toplam</Text>
            </View>
          </View>

          {/* Özel Ders Saati Card - if available */}
          {abonelikDetay.monthlyPrivateLessonHours > 0 && (
            <View className="bg-[#3A4857] rounded-xl p-5">
              <View className="flex-row items-center mb-3">
                <Ionicons name="time-outline" size={18} color="#21BBD5" />
                <Text className="text-gray-400 text-xs font-medium ml-2">
                  ÖZEL DERS SAATİ
                </Text>
              </View>
              <Text className="text-white text-2xl font-bold">
                {abonelikDetay.monthlyPrivateLessonHours}
              </Text>
              <Text className="text-gray-500 text-xs mt-2">saat/ay</Text>
            </View>
          )}
        </View>

        {/* Subscription Status */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-8">
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-white text-lg font-semibold">
              Abonelik Durumu
            </Text>
            <View
              className={`${getStatusColor(
                abonelikDetay.status || "Aktif",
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
              <View>
                <Text className="text-white font-semibold text-right">
                  {new Date(abonelikDetay.endDate).toLocaleDateString("tr-TR")}
                </Text>
                {memberProfile &&
                memberProfile.remainingDays > abonelikDetay.remainingDays ? (
                  <View>
                    <Text className="text-yellow-400 text-xs mt-2 text-right font-semibold">
                      Kupon ile Yeni Bitiş:
                    </Text>
                    <Text className="text-yellow-300 text-xs mt-1 text-right font-bold">
                      {new Date(
                        new Date(abonelikDetay.endDate).getTime() +
                          (memberProfile.remainingDays -
                            abonelikDetay.remainingDays) *
                            24 *
                            60 *
                            60 *
                            1000,
                      ).toLocaleDateString("tr-TR")}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        </View>

        {/* Package Features */}
        {abonelikDetay &&
          abonelikDetay.features &&
          abonelikDetay.features.length > 0 && (
            <View className="bg-[#3A4857] rounded-2xl p-6 mb-8">
              <View className="flex-row items-center mb-6">
                <Ionicons name="checkmark-circle" size={20} color="#21BBD5" />
                <Text className="text-white text-lg font-semibold ml-3">
                  Paket Avantajları
                </Text>
              </View>

              <View className="gap-4">
                {abonelikDetay.features.map((feature, index) => (
                  <View
                    key={index}
                    className="flex-row items-center justify-between"
                  >
                    <View className="flex-row items-center flex-1">
                      <View className="bg-[#21BBD5] rounded-full w-6 h-6 items-center justify-center mr-4">
                        <Ionicons name="checkmark" size={14} color="white" />
                      </View>
                      <Text className="text-gray-300 text-sm flex-1 leading-6">
                        {feature}
                      </Text>
                    </View>
                    {(feature.toLowerCase().includes("özel ders") ||
                      feature.toLowerCase().includes("private")) &&
                    abonelikDetay.monthlyPrivateLessonHours &&
                    abonelikDetay.monthlyPrivateLessonHours > 0 ? (
                      <View className="bg-purple-600/30 border border-purple-500/50 px-3 py-1 rounded-lg ml-2">
                        <Text className="text-purple-200 text-xs font-semibold">
                          {abonelikDetay.monthlyPrivateLessonHours}h/ay
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ))}
              </View>
            </View>
          )}

        {/* Action Buttons */}
        <View className="gap-5 mb-8">
          <GradientButton
            title="Diğer Paketleri Görüntüle"
            onPress={handleUpgradePackage}
            size="md"
          />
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
