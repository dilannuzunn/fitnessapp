import React, { useMemo } from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import { useUserProfile } from "@/context/UserProfileContext";
import { usePackageStorage } from "@/context/PackageStorageContext";
import { Ionicons } from "@expo/vector-icons";

export default function AbonelikDetaylariScreen() {
  const { profile } = useUserProfile();
  const { getPackageByName } = usePackageStorage();

  console.log("Profile:", profile);
  console.log("Package name being searched:", profile.package);

  const currentPackage = useMemo(() => {
    const pkg = getPackageByName(profile.package || "");
    console.log("Found package:", pkg);
    return pkg;
  }, [profile.package, getPackageByName]);

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Abonelik Detayları"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
      >
        {currentPackage ? (
          <>
            {/* Package Header */}
            <View className="bg-gradient-to-r from-[#21BBD5] to-cyan-500 rounded-2xl p-6 mb-6">
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  <Text className="text-white text-3xl font-bold mb-2">
                    {currentPackage.name}
                  </Text>
                  <View className="flex-row items-center mb-3">
                    <Ionicons name="time-outline" size={18} color="white" />
                    <Text className="text-white text-base ml-2 font-semibold">
                      {currentPackage.duration}
                    </Text>
                  </View>
                  <Text className="text-white text-2xl font-bold">
                    {currentPackage.price}₺<Text className="text-sm">/ay</Text>
                  </Text>
                </View>
                {currentPackage.isPopular && (
                  <View className="bg-yellow-400 px-3 py-1 rounded-full">
                    <Text className="text-gray-900 text-xs font-bold">
                      Popüler
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Package Status */}
            <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
              <Text className="text-white text-lg font-semibold mb-4">
                Abonelik Durumu
              </Text>

              <View className="gap-3">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <Ionicons name="calendar" size={18} color="#21BBD5" />
                    <Text className="text-gray-300 text-sm ml-3">
                      Kalan Gün
                    </Text>
                  </View>
                  <Text className="text-white font-bold text-lg">
                    {profile.remainingDays || 0} gün
                  </Text>
                </View>

                <View className="h-px bg-gray-700" />

                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color="#21BBD5"
                    />
                    <Text className="text-gray-300 text-sm ml-3">
                      Toplam Ziyaret
                    </Text>
                  </View>
                  <Text className="text-white font-bold text-lg">
                    {profile.totalVisits || 0} ziyaret
                  </Text>
                </View>

                <View className="h-px bg-gray-700" />

                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <Ionicons
                      name="shield-checkmark"
                      size={18}
                      color="#21BBD5"
                    />
                    <Text className="text-gray-300 text-sm ml-3">Durum</Text>
                  </View>
                  <View className="bg-green-500 px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-bold">
                      {profile.status || "Aktif"}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Package Features */}
            <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
              <Text className="text-white text-lg font-semibold mb-4">
                Paket İçeriği
              </Text>

              <View>
                {currentPackage.features.map((feature, index) => (
                  <View
                    key={index}
                    className="flex-row items-center py-3 border-b border-gray-700 last:border-b-0"
                  >
                    <View className="bg-[#21BBD5] rounded-full w-6 h-6 items-center justify-center mr-3">
                      <Ionicons name="checkmark" size={14} color="white" />
                    </View>
                    <Text className="text-gray-300 text-sm flex-1">
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
            {/* Info Card */}
            <View className="bg-blue-900/20 border border-blue-500 rounded-lg p-4 mb-20">
              <View className="flex-row items-start">
                <Ionicons name="information" size={20} color="#21BBD5" />
                <View className="ml-3 flex-1">
                  <Text className="text-[#21BBD5] font-semibold mb-1">
                    Bilgi
                  </Text>
                  <Text className="text-gray-300 text-sm">
                    Abonelik detaylarınızı görüntülemektesiniz. Paketinizi
                    yükseltmek veya değiştirmek için yönetici ile iletişime
                    geçiniz.
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="alert-circle-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 text-center">
              Abonelik paketi bulunamadı
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
