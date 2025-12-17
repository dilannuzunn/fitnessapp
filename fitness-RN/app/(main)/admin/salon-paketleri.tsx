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
import CampaignModal from "@/components/CampaignModal";
import { Ionicons } from "@expo/vector-icons";
import {
  packageService,
  mapPackageToFrontend,
  mapPackageToBackend,
  type PackageResponse,
} from "@/services/admin/paketService";
import { salonService } from "@/services/admin/salonService";

interface Package {
  id: number;
  name: string;
  duration: string;
  price: number;
  features: string[];
  isPopular: boolean;
}

interface Campaign {
  id: number;
  title: string;
  description: string;
  entryThreshold: number; // Kaç giriş yapıldığında ödül aktif olur (örnek: 100)
  bonusMonths: number; // Kaç ay bonus verilecek
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export default function SalonPaketleriScreen() {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  const [isNewPackage, setIsNewPackage] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [salonId, setSalonId] = useState<number | null>(null);
  const [campaign, setCampaign] = useState<Campaign>({
    id: 1,
    title: "100 Girişe 1 Ay Hediye",
    description: "Üyeler salona 100 kere girdikten sonra paketlerine ekstra 1 ay eklenir",
    entryThreshold: 100,
    bonusMonths: 1,
    startDate: "01.11.2025",
    endDate: "31.12.2025",
    isActive: true,
  });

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

  // Backend'den paket verilerini yükle
  const loadPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("DEBUG: Starting loadPackages, salonId:", salonId);

      // İlk salon ID'yi al
      if (!salonId) {
        console.log("DEBUG: No salonId, fetching salons...");
        const salons = await salonService.getAllSalons();
        console.log("DEBUG: Salons fetched:", salons);
        if (salons.length > 0) {
          console.log("DEBUG: Using salon ID:", salons[0].salon_id);
          setSalonId(salons[0].salon_id);
          console.log(
            "DEBUG: Calling getPackagesBySalonId with ID:",
            salons[0].salon_id
          );
          const salonPackages = await packageService.getPackagesBySalonId(
            salons[0].salon_id
          );
          console.log("DEBUG: Packages from backend:", salonPackages);
          const mappedPackages = salonPackages.map(mapPackageToFrontend);
          console.log("DEBUG: Mapped packages:", mappedPackages);
          setPackages(mappedPackages);
        } else {
          console.log("No salons found");
          setPackages([]);
        }
      } else {
        console.log("DEBUG: Using existing salonId:", salonId);
        const salonPackages = await packageService.getPackagesBySalonId(
          salonId
        );
        console.log("DEBUG: Packages from backend:", salonPackages);
        const mappedPackages = salonPackages.map(mapPackageToFrontend);
        console.log("DEBUG: Mapped packages:", mappedPackages);
        setPackages(mappedPackages);
      }

      console.log("DEBUG: Final packages state will be:", packages);
    } catch (error) {
      console.error("ERROR Failed to load packages:", error);
      setError("Paketler yüklenirken hata oluştu");
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [salonId]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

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
        setLoading(true);
        const backendData = mapPackageToBackend(packageData, salonId || 1);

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
        await loadPackages();
        handleCloseModal();
      } catch (error) {
        console.error("Error saving package:", error);
        Alert.alert("Hata", "Paket kaydedilirken hata oluştu");
      } finally {
        setLoading(false);
      }
    },
    [isNewPackage, loadPackages]
  );

  const handleOpenCampaignModal = useCallback(() => {
    setShowCampaignModal(true);
  }, []);

  const handleCloseCampaignModal = useCallback(() => {
    setShowCampaignModal(false);
  }, []);

  const handleDeletePackage = useCallback(
    async (packageId: number) => {
      try {
        setLoading(true);
        await packageService.deletePackage(packageId);
        Alert.alert("Başarılı", "Paket silindi");

        // Listeyi yeniden yükle
        await loadPackages();
      } catch (error) {
        console.error("Error deleting package:", error);
        Alert.alert("Hata", "Paket silinirken hata oluştu");
      } finally {
        setLoading(false);
      }
    },
    [loadPackages]
  );

  const handleSaveCampaign = useCallback((updatedCampaign: Campaign) => {
    setCampaign(updatedCampaign);
    console.log("Kampanya kaydedildi:", updatedCampaign);
    console.log("Giriş Eşiği:", updatedCampaign.entryThreshold, "giriş");
    console.log("Bonus Ay:", updatedCampaign.bonusMonths, "ay");
    console.log("Açıklama:", updatedCampaign.description);
    
    // TODO: Backend'e kampanya verilerini kaydet
    // await campaignService.updateCampaign(updatedCampaign);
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
              onPress={loadPackages}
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

        {/* Kampanya Banner - sadece paket varsa göster */}
        {!loading && !error && packages.length > 0 && (
          <View className="bg-gradient-to-r from-purple-600 to-blue-500 rounded-2xl p-6 mb-6">
            <View className="flex-row items-center">
              <Ionicons name="gift" size={24} color="#FFFFFF" />
              <View className="ml-3 flex-1">
                <Text className="text-white text-sm font-medium">
                  Etkin Kampanya:
                </Text>
                <Text className="text-white text-xs font-bold">
                  {campaign.entryThreshold} giriş → +{campaign.bonusMonths} ay
                </Text>
              </View>
              <TouchableOpacity
                className="bg-[#21BBD5] bg-opacity-20 px-4 py-3 rounded-full"
                onPress={handleOpenCampaignModal}
              >
                <Text className="text-white text-xs font-medium">
                  Yönet
                </Text>
              </TouchableOpacity>
            </View>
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
      <CampaignModal
        visible={showCampaignModal}
        campaign={campaign}
        onClose={handleCloseCampaignModal}
        onSave={handleSaveCampaign}
      />
      <RoleBasedBottomNav role="admin" activeTab="home" />
    </View>
  );
}
