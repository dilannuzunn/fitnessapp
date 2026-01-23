import React, { useState, useEffect } from "react";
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
import EditSalonModal from "@/components/EditSalonModal";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  salonService,
  mapSalonToFrontend,
  mapSalonToBackend,
  type SalonResponse,
} from "@/services/admin/salonService";
import { useSalonStore } from "@/store/salonStore";

export default function SalonBilgileriScreen() {
  const { role = "admin" } = useLocalSearchParams<{ role?: string }>();
  const userRole = (role as "admin" | "trainer" | "member") || "admin";

  const [salon, setSalon] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const { updateSalonLocally, loadSalons } = useSalonStore();
  // Backend'den salon bilgilerini yükle
  const loadSalonData = async () => {
    try {
      setLoading(true);
      setError(null);
      // Tüm salonları getir ve ID:1'i bul (sadece bu endpoint var)
      const allSalons = await salonService.getAllSalons();
      const salonData = allSalons.find((s) => s.salon_id === 1);
      if (!salonData) {
        setError("Salon (ID:1) bulunamadı");
        setLoading(false);
        return;
      }
      console.log("Backend'den gelen salon data:", salonData);
      console.log("🔍 aktif_uye_sayisi:", salonData.aktif_uye_sayisi);
      const mappedSalon = mapSalonToFrontend(salonData);
      console.log("Mapped salon data:", mappedSalon);
      console.log("🔍 Mapped activeMembers:", mappedSalon.activeMembers);
      setSalon(mappedSalon);
    } catch (error) {
      console.error("Failed to load salon data:", error);
      setError("Salon bilgileri yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSalon = async (salonData: any) => {
    try {
      setSalon(salonData);
      if (updateSalonLocally) {
        updateSalonLocally(salonData.id, salonData);
      }
      const backendData = mapSalonToBackend(salonData.id, salonData);
      await salonService.updateSalon(salonData.id, backendData);
      Alert.alert("Başarılı", "Salon bilgileri güncellendi");
      await loadSalonData(); // Refresh data
    } catch (error) {
      console.error("Failed to update salon:", error);
      Alert.alert("Hata", "Salon güncellenirken hata oluştu");
      loadSalons();
    }
  };

  useEffect(() => {
    loadSalonData();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader title="Salon Bilgileri" showBackButton={true} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#21BBD5" />
          <Text className="text-gray-400 text-lg mt-4">
            Salon bilgileri yükleniyor...
          </Text>
        </View>
        <RoleBasedBottomNav role={userRole} />
      </View>
    );
  }

  if (error || !salon) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader title="Salon Bilgileri" showBackButton={true} />
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text className="text-red-400 text-lg mt-4 mb-2">Hata Oluştu</Text>
          <Text className="text-gray-400 text-sm text-center mb-4">
            {error}
          </Text>
          <TouchableOpacity
            className="bg-[#21BBD5] px-6 py-3 rounded-lg"
            onPress={loadSalonData}
          >
            <Text className="text-white font-medium">Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
        <RoleBasedBottomNav role={userRole} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Salon Bilgileri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Salon Header Card */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-4">
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 bg-[#21BBD5] rounded-full items-center justify-center mr-4">
              <Ionicons name="business" size={24} color="#FFFFFF" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xl font-bold">{salon.name}</Text>
              <Text className="text-[#21BBD5] text-sm">{salon.address}</Text>
            </View>
            {/* Edit Button */}
            <TouchableOpacity
              onPress={() => setShowEditModal(true)}
              className="w-10 h-10 bg-[#21BBD5] rounded-full items-center justify-center"
            >
              <Ionicons name="pencil" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View className="gap-2">
            <Text className="text-white text-sm">📞 {salon.phone}</Text>
            {salon.email && (
              <Text className="text-white text-sm">📧 {salon.email}</Text>
            )}
            {salon.website && (
              <Text className="text-white text-sm">🌐 {salon.website}</Text>
            )}
            {salon.workingHoursStart && salon.workingHoursEnd && (
              <Text className="text-white text-sm">
                🕐 {salon.workingHoursStart} - {salon.workingHoursEnd}
              </Text>
            )}
          </View>
        </View>

        {/* Açıklama Kartı */}
        {salon.description && (
          <View className="bg-[#3A4857] rounded-2xl p-6 mb-4">
            <View className="flex-row items-center mb-3">
              <Ionicons name="information-circle" size={20} color="#21BBD5" />
              <Text className="text-gray-400 font-semibold text-base ml-2">
                Açıklama
              </Text>
            </View>
            <Text className="text-white text-sm leading-6">
              {salon.description}
            </Text>
          </View>
        )}

        {/* Özellikler Section */}
        {salon.features && salon.features.length > 0 && (
          <View className="mb-4">
            <View className="flex-row items-center mb-3">
              <Ionicons name="sparkles" size={20} color="#21BBD5" />
              <Text className="text-gray-400 font-semibold text-base ml-2">
                Özellikler
              </Text>
            </View>

            <View className="flex-row flex-wrap justify-between">
              {salon.features.map((feature: string, index: number) => (
                <View
                  key={`feature-${index}`}
                  className="w-[48%] bg-gradient-to-br from-[#21BBD5]/20 to-[#21BBD5]/5 rounded-xl p-2 mb-2 border border-[#21BBD5]/40"
                >
                  <View className="flex-row items-center">
                    <View className="w-8 h-8 bg-[#21BBD5]/40 rounded-full items-center justify-center mr-2">
                      <Ionicons name="checkmark" size={14} color="#21BBD5" />
                    </View>
                    <Text className="text-white text-s font-semibold flex-1">
                      {feature}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Kapasite Card */}
        <View className="bg-[#3A4857] rounded-2xl p-6 mb-4 mt-4">
          <Text className="text-gray-400 font-semibold text-lg mb-2">
            Kapasite
          </Text>
          <Text className="text-white text-3xl font-bold mb-2">
            {salon.capacity}
          </Text>

          {/* Progress Bar */}
          <View className="mt-4 mb-4">
            <View className="w-full h-2 bg-gray-600 rounded-full">
              <View
                className="h-2 bg-[#21BBD5] rounded-full"
                style={{
                  width: `${Math.min(
                    (salon.activeMembers / salon.capacity) * 100,
                    100,
                  )}%`,
                }}
              />
            </View>
            <Text className="text-gray-400 text-sm mt-2">
              {salon.activeMembers} / {salon.capacity} üye (
              {Math.round((salon.activeMembers / salon.capacity) * 100)}%)
            </Text>
          </View>
        </View>
      </ScrollView>

      <EditSalonModal
        visible={showEditModal}
        salon={salon}
        onClose={() => setShowEditModal(false)}
        onSave={handleSaveSalon}
      />

      <RoleBasedBottomNav role={userRole} />
    </View>
  );
}
