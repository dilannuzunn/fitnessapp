import React, { useState, useCallback } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import EditPackageModal from "@/components/EditPackageModal";
import { Ionicons } from "@expo/vector-icons";

interface Package {
  id: number;
  name: string;
  duration: string;
  price: number;
  features: string[];
  isPopular: boolean;
}

export default function SalonPaketleriScreen() {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);

  const packages = [
    {
      id: 1,
      name: "Fit Premium",
      duration: "3 Ay",
      price: 899,
      features: ["Sınırsız Giriş", "Tüm Grup Dersleri", "Eğitmen Desteği"],
      isPopular: true,
    },
    {
      id: 2,
      name: "Standard",
      duration: "2 Ay",
      price: 599,
      features: ["Günlük 1 Giriş", "Seçili Dersler"],
      isPopular: false,
    },
    {
      id: 3,
      name: "Öğrenci",
      duration: "1 Ay",
      price: 399,
      features: ["Sınırsız Giriş", "Grup Dersleri(sınırlı %30 indirim)"],
      isPopular: false,
    },
  ];

  // Veritabanından gelecek özellikler listesi
  const availableFeatures = [
    "Sınırsız Giriş",
    "Tüm Grup Dersleri",
    "Eğitmen Desteği",
    "Günlük 1 Giriş",
    "Seçili Dersler",
    "Özel Ders İmkanı",
    "Beslenme Danışmanlığı",
    "Sauna Kullanımı",
    "Havuz Kullanımı",
    "Grup Dersleri (%30 indirim)",
  ];

  const handleEditPackage = useCallback((pkg: Package) => {
    setEditingPackage(pkg);
    setShowEditModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowEditModal(false);
    setEditingPackage(null);
  }, []);

  const handleSavePackage = useCallback((packageData: any) => {
    // Burada API'ye kaydetme işlemi yapılacak
    console.log("Package saved:", packageData);
    // Paketler listesini güncelle
    // setPackages(prev => prev.map(p => p.id === packageData.id ? packageData : p));
  }, []);

  const PackageCard = ({ pkg }: { pkg: Package }) => (
    <View className="bg-[#3A4857] rounded-2xl p-6 mb-4">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-1">
          <Text className="text-white text-xl font-bold mb-1">{pkg.name}</Text>
          <View className="flex-row items-center">
            <Ionicons name="time-outline" size={16} color="#21BBD5" />
            <Text className="text-[#21BBD5] text-sm ml-1">{pkg.duration}</Text>
          </View>
        </View>
        {pkg.isPopular && (
          <View className="bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 rounded-full">
            <Text className="text-white text-xs font-medium">Popüler</Text>
          </View>
        )}
      </View>

      <View className="mb-4">
        <Text className="text-white text-3xl font-bold">
          {pkg.price}₺<Text className="text-gray-400 text-lg">/ay</Text>
        </Text>
      </View>

      <View className="mb-6">
        {pkg.features.map((feature: string, index: number) => (
          <View key={index} className="flex-row items-center mb-2">
            <Ionicons name="checkmark-circle" size={16} color="#21BBD5" />
            <Text className="text-white text-sm ml-2">{feature}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        className="bg-[#21BBD5] rounded-xl py-3"
        onPress={() => handleEditPackage(pkg)}
      >
        <Text className="text-white text-center font-semibold">Detay</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Salon Paketleri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {packages.map((pkg) => (
          <PackageCard key={pkg.id} pkg={pkg} />
        ))}

        {/* Kampanya Banner */}
        <View className="bg-gradient-to-r from-purple-600 to-blue-500 rounded-2xl p-6 mb-6">
          <View className="flex-row items-center">
            <Ionicons name="information-circle" size={24} color="#FFFFFF" />
            <View className="ml-3 flex-1">
              <Text className="text-white text-sm font-medium">
                Devam eden kampanya:
              </Text>
              <Text className="text-white text-xs">6 ay al 1'i hediye</Text>
            </View>
            <TouchableOpacity className="bg-[#21BBD5] bg-opacity-20 px-4 py-3 rounded-full">
              <Text className="text-white text-xs font-medium">
                Kampanyayı Yönet
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <EditPackageModal
        visible={showEditModal}
        package={editingPackage}
        availableFeatures={availableFeatures}
        onClose={handleCloseModal}
        onSave={handleSavePackage}
      />
      <RoleBasedBottomNav role="admin" activeTab="home" />
    </View>
  );
}
