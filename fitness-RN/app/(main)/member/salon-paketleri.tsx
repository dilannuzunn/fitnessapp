import React from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { usePackageStorage } from "@/context/PackageStorageContext";
import { Ionicons } from "@expo/vector-icons";

export default function SalonPaketleriScreen() {
  const { packages } = usePackageStorage();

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
        {packages.length > 0 ? (
          <View className="pb-6">
            {packages.map((pkg) => (
              <View
                key={pkg.id}
                className={`rounded-2xl p-6 mb-4 border-2 ${
                  pkg.isPopular
                    ? "bg-cyan-400/10 border-cyan-400"
                    : "bg-[#3A4857] border-[#3A4857]"
                }`}
              >
                {/* Header with name and popular badge */}
                <View className="flex-row items-center justify-between mb-4">
                  <View className="flex-1">
                    <Text className="text-white text-xl font-bold">
                      {pkg.name}
                    </Text>
                    <Text className="text-gray-400 text-sm mt-1">
                      {pkg.duration}
                    </Text>
                  </View>
                  {pkg.isPopular && (
                    <View className="bg-yellow-400 rounded-full px-3 py-1 ml-4">
                      <Text className="text-[#2A2C38] text-xs font-bold">
                        POPÜLER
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
                    ₺{pkg.price}
                  </Text>
                </View>

                {/* Features */}
                <View className="mb-4">
                  <Text className="text-white text-sm font-semibold mb-3">
                    Dahil Edilen Özellikler:
                  </Text>
                  {pkg.features.map((feature: string, index: number) => (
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
                  ))}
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
          <View className="flex items-center justify-center py-12">
            <Ionicons name="cube-outline" size={80} color="#6B7280" />
            <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
              Paket Bulunamadı
            </Text>
          </View>
        )}
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
