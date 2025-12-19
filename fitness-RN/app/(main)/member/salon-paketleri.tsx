import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import {
  memberPackageService,
  type MemberPackageResponse,
} from "@/services/member/memberPackageService";

export default function SalonPaketleriScreen() {
  const [packages, setPackages] = useState<MemberPackageResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await memberPackageService.getAllPackages();
      setPackages(data);
    } catch (err: any) {
      console.error("Error loading packages:", err);
      setError("Paketler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Salon Paketleri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
      >
        {loading && (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Yükleniyor...</Text>
          </View>
        )}

        {error && (
          <View className="bg-red-900 rounded-lg p-4 mb-4">
            <Text className="text-red-200 text-center text-sm">{error}</Text>
            <TouchableOpacity
              className="bg-red-700 px-3 py-2 rounded-lg mt-2"
              onPress={loadPackages}
            >
              <Text className="text-white text-center text-sm font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && packages.length > 0 ? (
          <View className="pb-6">
            {packages.map((pkg, index) => (
              <View
                key={index}
                className="rounded-2xl p-6 mb-4 border-2 bg-[#3A4857] border-[#3A4857]"
              >
                {/* Header with name */}
                <View className="flex-row items-center justify-between mb-4">
                  <View className="flex-1">
                    <Text className="text-white text-xl font-bold">
                      {pkg.paket_adi}
                    </Text>
                    <Text className="text-gray-400 text-sm mt-1">
                      {pkg.sure_gun} gün
                    </Text>
                  </View>
                  {pkg.populer && (
                    <View className="bg-cyan-500 px-3 py-1 rounded-full">
                      <Text className="text-white text-xs font-bold">
                        Popüler
                      </Text>
                    </View>
                  )}
                </View>

                {/* Price */}
                <View className="bg-[#2A2C38] rounded-lg p-4 mb-4">
                  <Text className="text-gray-400 text-sm mb-1">
                    Üyelik Fiyatı
                  </Text>
                  <Text className="text-cyan-400 text-3xl font-bold">
                    ₺{pkg.fiyat}
                  </Text>
                </View>

                {/* Features */}
                <View className="mb-4">
                  <Text className="text-white text-sm font-semibold mb-3">
                    Dahil Edilen Özellikler:
                  </Text>
                  {pkg.Ozellikler && pkg.Ozellikler.length > 0 ? (
                    pkg.Ozellikler.map((feature: string, index: number) => (
                      <View
                        key={index}
                        className="flex-row items-flex-start mb-2"
                      >
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#21BBD5"
                          style={{ marginRight: 10, marginTop: 2 }}
                        />
                        <Text className="text-gray-300 text-sm flex-1">
                          {feature}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text className="text-gray-400 text-sm">
                      Özellik bilgisi yok
                    </Text>
                  )}
                </View>
              </View>
            ))}

            {/* Info Banner */}
            <View className="bg-cyan-400/10 border border-cyan-400/30 rounded-xl p-4 mb-6">
              <View className="flex-row items-flex-start">
                <Ionicons
                  name="information-circle"
                  size={24}
                  color="#06B6D4"
                  style={{ marginRight: 12, marginTop: 2 }}
                />
                <Text className="text-gray-300 text-sm flex-1">
                  Paket detayları hakkında sorularınız varsa, lütfen bize
                  ulaşınız.
                </Text>
              </View>
            </View>
          </View>
        ) : (
          !loading && (
            <View className="flex items-center justify-center py-12">
              <Ionicons name="cube-outline" size={80} color="#6B7280" />
              <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
                Paket Bulunamadı
              </Text>
            </View>
          )
        )}
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
