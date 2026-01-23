import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import EditPackageModal from "@/components/EditPackageModal";
import { Ionicons } from "@expo/vector-icons";
import { usePackageStore } from "@/store/packageStore";
import {
  packageService,
  mapPackageToFrontend,
  mapPackageToBackend,
} from "@/services/admin/paketService";

interface Package {
  id: number;
  name: string;
  duration: string;
  price: number;
  features: string[];
  isPopular: boolean;
  ozelDersSaati?: number;
}

export default function SalonPaketleriScreen() {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  const [isNewPackage, setIsNewPackage] = useState(false);

  // Zustand store
  const {
    packages: rawPackages,
    loading,
    error,
    loadPackages,
  } = usePackageStore();

  // Backend formatını frontend formatına çevir
  const packages = rawPackages.map(mapPackageToFrontend);
  const [salonId] = useState<number>(1);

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

  // Sayfa yüklenince paketleri getir
  useEffect(() => {
    loadPackages(salonId);
  }, []);

  const handleEditPackage = useCallback((pkg: Package) => {
    setEditingPackage(pkg);
    setIsNewPackage(false);
    setShowEditModal(true);
  }, []);

  const handleAddNewPackage = useCallback(() => {
    setEditingPackage(null);
    setIsNewPackage(true);
    setShowEditModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowEditModal(false);
    setEditingPackage(null);
    setIsNewPackage(false);
  }, []);

  const handleSavePackage = useCallback(
    async (packageData: any) => {
      try {
        const backendData = mapPackageToBackend(packageData, salonId || 1);

        // Eğer bu paket popüler yapılıyorsa, önce diğer popüler paketlerin popülerliğini kaldır
        if (packageData.isPopular) {
          const otherPopularPackages = packages.filter(
            (pkg) => pkg.isPopular && pkg.id !== packageData.id,
          );

          for (const pkg of otherPopularPackages) {
            const unpopularData = mapPackageToBackend(
              { ...pkg, isPopular: false },
              salonId || 1,
            );
            await packageService.updatePackage(pkg.id, unpopularData);
          }
        }

        if (isNewPackage) {
          // Yeni paket ekle
          await packageService.addPackage(backendData);
          Alert.alert("Başarılı", "Yeni paket eklendi");
        } else {
          // Mevcut paketi güncelle
          await packageService.updatePackage(packageData.id, backendData);
          Alert.alert("Başarılı", "Paket güncellendi");
        }

        // Listeyi yeniden yükle
        await loadPackages(salonId);
        handleCloseModal();
      } catch (error) {
        console.error("Error saving package:", error);
        Alert.alert("Hata", "Paket kaydedilirken hata oluştu");
      }
    },
    [isNewPackage, salonId, packages],
  );

  const handleDeletePackage = useCallback(
    async (packageId: number) => {
      try {
        await packageService.deletePackage(packageId);
        Alert.alert("Başarılı", "Paket silindi");

        // Listeyi yeniden yükle
        await loadPackages(salonId);
      } catch (error) {
        console.error("Error deleting package:", error);
        Alert.alert("Hata", "Paket silinirken hata oluştu");
      }
    },
    [salonId],
  );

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
        <View className="flex-row items-center gap-2">
          {pkg.isPopular && (
            <View className="bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 rounded-full">
              <Text className="text-white text-xs font-medium">Popüler</Text>
            </View>
          )}
          <TouchableOpacity
            onPress={() => handleDeletePackage(pkg.id)}
            className="p-2 rounded-lg hover:bg-red-500/20"
          >
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View className="mb-4">
        <Text className="text-white text-3xl font-bold">
          {pkg.price}₺<Text className="text-gray-400 text-lg">/ay</Text>
        </Text>
      </View>

      <View className="mb-6">
        {pkg.features.map((feature: string, index: number) => (
          <View
            key={index}
            className="flex-row items-center justify-between mb-2"
          >
            <View className="flex-row items-center flex-1">
              <Ionicons name="checkmark-circle" size={16} color="#21BBD5" />
              <Text className="text-white text-sm ml-2 flex-1">{feature}</Text>
            </View>
            {feature.toLowerCase().includes("özel ders") &&
              pkg.ozelDersSaati > 0 && (
                <View className="bg-[#21BBD5]/30 border border-blue-500/50 px-2 py-1 rounded-lg ml-2">
                  <Text className="text-white text-xs font-semibold">
                    {pkg.ozelDersSaati}h
                  </Text>
                </View>
              )}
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
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {loading ? (
          <View className="flex-1 items-center justify-center py-20">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 text-lg mt-4">
              Paketler yükleniyor...
            </Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
            <Text className="text-red-400 text-lg mt-4 mb-2">Hata Oluştu</Text>
            <Text className="text-gray-400 text-sm text-center px-8 mb-4">
              {error}
            </Text>
            <TouchableOpacity
              className="bg-[#21BBD5] px-6 py-3 rounded-lg"
              onPress={() => loadPackages(salonId)}
            >
              <Text className="text-white font-medium">Tekrar Dene</Text>
            </TouchableOpacity>
          </View>
        ) : packages.length > 0 ? (
          packages.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)
        ) : (
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="receipt-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 mb-2">
              Henüz paket bulunmuyor
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8">
              Yeni paket eklemek için + butonuna tıklayın
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Yeni Paket Ekleme Butonu (FAB) */}
      <TouchableOpacity
        className="absolute bottom-20 right-6 bg-[#21BBD5] rounded-full w-16 h-16 items-center justify-center shadow-lg"
        onPress={handleAddNewPackage}
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      <EditPackageModal
        visible={showEditModal}
        package={editingPackage}
        availableFeatures={availableFeatures}
        onClose={handleCloseModal}
        onSave={handleSavePackage}
        isNew={isNewPackage}
      />
      <RoleBasedBottomNav role="admin" activeTab="home" />
    </View>
  );
}
