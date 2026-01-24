import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput as RNTextInput,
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
    updatePackageOzelDersSaati,
  } = usePackageStore();

  // Backend formatını frontend formatına çevir
  const packages = rawPackages.map(mapPackageToFrontend);
  const [salonId] = useState<number>(1);
  const [features, setFeatures] = useState<
    Array<{ OzellikId: number; OzellikAdi: string }>
  >([]);
  const [newFeatureName, setNewFeatureName] = useState("");
  const [showAddFeatureForm, setShowAddFeatureForm] = useState(false);
  const [loadingFeatures, setLoadingFeatures] = useState(false);
  const [showFeaturesList, setShowFeaturesList] = useState(false);

  // Sayfa yüklenince paketleri ve özellikleri getir
  useEffect(() => {
    loadPackages(salonId);
    loadFeatures();
  }, []);

  const loadFeatures = async () => {
    try {
      setLoadingFeatures(true);
      const response = await packageService.getAllFeatures();
      setFeatures(response);
    } catch (error) {
      console.error("Özellikler yüklenirken hata:", error);
    } finally {
      setLoadingFeatures(false);
    }
  };

  const handleAddFeature = async () => {
    if (!newFeatureName.trim()) {
      Alert.alert("Hata", "Özellik adı boş olamaz");
      return;
    }

    try {
      console.log("📝 Gönderilen özellik:", {
        OzellikAdi: newFeatureName.trim(),
      });
      await packageService.addFeature(newFeatureName.trim());
      setNewFeatureName("");
      setShowAddFeatureForm(false);
      await loadFeatures();
    } catch (error) {
      console.error("Özellik eklenirken hata:", error);
      Alert.alert(
        "Hata",
        error instanceof Error
          ? error.message
          : "Özellik eklenirken hata oluştu",
      );
    }
  };

  const handleDeleteFeature = async (OzellikId: number) => {
    Alert.alert("Sil", "Bu özelliği silmek istediğinize emin misiniz?", [
      {
        text: "İptal",
        onPress: () => {},
        style: "cancel",
      },
      {
        text: "Sil",
        onPress: async () => {
          try {
            await packageService.deleteFeature(OzellikId);
            Alert.alert("Başarılı", "Özellik silindi");
            await loadFeatures();
          } catch (error) {
            console.error("Özellik silinirken hata:", error);
            Alert.alert("Hata", "Özellik silinirken hata oluştu");
          }
        },
        style: "destructive",
      },
    ]);
  };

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

        // Backend response'ta olmadığı için, store'u manual olarak güncelle
        if (packageData.ozelDersSaati && packageData.ozelDersSaati > 0) {
          updatePackageOzelDersSaati(packageData.id, packageData.ozelDersSaati);
        }

        handleCloseModal();
      } catch (error) {
        console.error("Error saving package:", error);
        Alert.alert("Hata", "Paket kaydedilirken hata oluştu");
      }
    },
    [isNewPackage, salonId, packages, loadPackages, updatePackageOzelDersSaati],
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
        {/* Paket Özellikleri Yönetimi */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-6">
          <TouchableOpacity
            onPress={() => setShowFeaturesList(!showFeaturesList)}
            className="flex-row items-center justify-between mb-4"
          >
            <View className="flex-row items-center flex-1">
              <Ionicons name="sparkles" size={24} color="#21BBD5" />
              <Text className="text-white text-lg font-bold ml-3">
                Paket Özellikleri
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              <View className="bg-[#21BBD5]/30 px-3 py-1 rounded-full">
                <Text className="text-[#21BBD5] text-sm font-semibold">
                  {features.length}
                </Text>
              </View>
              <Ionicons
                name={showFeaturesList ? "chevron-up" : "chevron-down"}
                size={24}
                color="#21BBD5"
              />
            </View>
          </TouchableOpacity>

          {showFeaturesList && (
            <>
              {/* Özellikleri Listele */}
              {loadingFeatures ? (
                <ActivityIndicator size="small" color="#21BBD5" />
              ) : features.length > 0 ? (
                <View className="mb-4 max-h-48">
                  <ScrollView
                    nestedScrollEnabled
                    showsVerticalScrollIndicator={false}
                  >
                    {features.map((feature, index) => (
                      <View
                        key={feature.OzellikId}
                        className="flex-row items-center justify-between bg-[#2A3847] rounded-lg p-3 mb-2"
                      >
                        <View className="flex-row items-center flex-1">
                          <View className="w-2 h-2 bg-[#21BBD5] rounded-full mr-3" />
                          <Text className="text-white text-sm flex-1">
                            {feature.OzellikAdi}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => handleDeleteFeature(feature.OzellikId)}
                          className="p-2"
                        >
                          <Ionicons
                            name="close-circle"
                            size={20}
                            color="#EF4444"
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              ) : (
                <Text className="text-gray-400 text-sm mb-4">
                  Henüz özellik eklenmedi
                </Text>
              )}

              {/* Yeni Özellik Ekleme */}
              {showAddFeatureForm ? (
                <View className="flex-row items-center gap-2">
                  <RNTextInput
                    className="flex-1 bg-[#2A3847] text-white p-3 rounded-lg border border-[#21BBD5]/30"
                    value={newFeatureName}
                    onChangeText={setNewFeatureName}
                    placeholder="Özellik adı"
                    placeholderTextColor="#9CA3AF"
                    autoFocus
                  />
                  <TouchableOpacity
                    className="bg-[#21BBD5] rounded-lg p-3"
                    onPress={handleAddFeature}
                  >
                    <Ionicons name="checkmark" size={20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="bg-red-500/30 rounded-lg p-3"
                    onPress={() => {
                      setShowAddFeatureForm(false);
                      setNewFeatureName("");
                    }}
                  >
                    <Ionicons name="close" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  className="flex-row items-center justify-center p-3 border-2 border-dashed border-[#21BBD5] rounded-lg"
                  onPress={() => setShowAddFeatureForm(true)}
                >
                  <Ionicons name="add" size={20} color="#21BBD5" />
                  <Text className="text-[#21BBD5] font-medium ml-2">
                    Yeni Özellik Ekle
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        {/* Paketler Başlığı */}
        <Text className="text-white text-lg font-bold mb-4">Paketler</Text>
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
        availableFeatures={features.map((f) => f.OzellikAdi)}
        onClose={handleCloseModal}
        onSave={handleSavePackage}
        isNew={isNewPackage}
      />
      <RoleBasedBottomNav role="admin" activeTab="home" />
    </View>
  );
}
