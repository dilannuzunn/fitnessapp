import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { apiClient } from "@/services/apiClient";

interface SalonOzellik {
  Ad: string;
}

interface Salon {
  salon_id: number;
  ad: string;
  adres: string;
  telefon: string;
  kapasite: number;
  aciklama?: string;
  CalismaSaatiBas?: string;
  CalismaSaatiBit?: string;
  web_sitesi?: string;
  e_posta?: string;
  aktif_uye_sayisi?: number;
  ozellikler: SalonOzellik[];
}

export default function SalonDetaylariScreen() {
  const [salonInfo, setSalonInfo] = useState<Salon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSalonInfo();
  }, []);

  const loadSalonInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient.get<Salon[]>("/Salon");
      console.log(
        "🔍 Backend'den gelen salon data:",
        JSON.stringify(data, null, 2),
      );
      console.log("📊 Aktif üye sayısı:", data[0]?.aktif_uye_sayisi);
      console.log("📊 Kapasite:", data[0]?.kapasite);
      if (Array.isArray(data) && data.length > 0) {
        setSalonInfo(data[0]);
      } else {
        throw new Error("Salon bilgisi bulunamadı");
      }
    } catch (err: any) {
      console.error("Error loading salon info:", err);
      setError("Salon bilgileri yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, "")}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleOpenMap = (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    Linking.openURL(`https://www.google.com/maps/search/${encodedAddress}`);
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Salon Detayları"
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
              onPress={loadSalonInfo}
            >
              <Text className="text-white text-center text-sm font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && salonInfo && (
          <>
            {/* Salon Name */}
            <View className="mb-8">
              <Text className="text-cyan-400 text-lg font-bold text-center">
                {salonInfo.ad}
              </Text>
            </View>

            {/* Contact Section */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                İletişim Bilgileri
              </Text>

              {/* Phone */}
              <TouchableOpacity
                onPress={() => handleCall(salonInfo.telefon || "")}
                className="bg-[#3A4857] rounded-xl p-4 mb-3 flex-row items-center"
              >
                <Ionicons
                  name="call"
                  size={24}
                  color="#21BBD5"
                  style={{ marginRight: 12 }}
                />
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm">Telefon</Text>
                  <Text className="text-white text-base font-semibold">
                    {salonInfo.telefon || "Bilgi yok"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
              </TouchableOpacity>

              {/* Email */}
              {salonInfo.e_posta && (
                <TouchableOpacity
                  onPress={() => handleEmail(salonInfo.e_posta || "")}
                  className="bg-[#3A4857] rounded-xl p-4 mb-3 flex-row items-center"
                >
                  <Ionicons
                    name="mail"
                    size={24}
                    color="#21BBD5"
                    style={{ marginRight: 12 }}
                  />
                  <View className="flex-1">
                    <Text className="text-gray-400 text-sm">E-posta</Text>
                    <Text className="text-white text-base font-semibold">
                      {salonInfo.e_posta}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
                </TouchableOpacity>
              )}

              {/* Address */}
              <TouchableOpacity
                onPress={() => handleOpenMap(salonInfo.adres || "")}
                className="bg-[#3A4857] rounded-xl p-4 mb-3 flex-row items-start"
              >
                <Ionicons
                  name="location"
                  size={24}
                  color="#21BBD5"
                  style={{ marginRight: 12, marginTop: 4 }}
                />
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm">Adres</Text>
                  <Text className="text-white text-base font-semibold leading-5">
                    {salonInfo.adres || "Bilgi yok"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color="#21BBD5"
                  style={{ marginTop: 4 }}
                />
              </TouchableOpacity>

              {/* Website */}
              {salonInfo.web_sitesi && (
                <TouchableOpacity
                  onPress={() => Linking.openURL(salonInfo.web_sitesi!)}
                  className="bg-[#3A4857] rounded-xl p-4 flex-row items-center"
                >
                  <Ionicons
                    name="globe"
                    size={24}
                    color="#21BBD5"
                    style={{ marginRight: 12 }}
                  />
                  <View className="flex-1">
                    <Text className="text-gray-400 text-sm">Web Sitesi</Text>
                    <Text className="text-white text-base font-semibold">
                      {salonInfo.web_sitesi}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
                </TouchableOpacity>
              )}
            </View>

            {/* Working Hours */}
            {salonInfo.CalismaSaatiBas && salonInfo.CalismaSaatiBit && (
              <View className="mb-6">
                <Text className="text-white text-lg font-bold mb-4">
                  Çalışma Saatleri
                </Text>

                <View className="bg-[#3A4857] rounded-xl p-4">
                  <View className="flex-row items-center">
                    <Ionicons name="time" size={24} color="#21BBD5" />
                    <Text className="text-white text-base font-semibold ml-3">
                      {salonInfo.CalismaSaatiBas} - {salonInfo.CalismaSaatiBit}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Capacity */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Kapasite Bilgileri
              </Text>

              <View className="bg-[#3A4857] rounded-xl p-4">
                <View className="flex-row items-center">
                  <Ionicons name="people" size={24} color="#21BBD5" />
                  <View className="ml-3 flex-1">
                    <Text className="text-gray-400 text-sm">
                      Toplam Kapasite
                    </Text>
                    <Text className="text-white text-base font-semibold">
                      {salonInfo.kapasite} kişi
                    </Text>
                  </View>
                </View>
                {salonInfo.aktif_uye_sayisi !== undefined && (
                  <View className="mt-3 pt-3 border-t border-[#4B5563]">
                    <View className="flex-row items-center">
                      <Ionicons name="person-add" size={24} color="#10B981" />
                      <View className="ml-3">
                        <Text className="text-gray-400 text-sm">
                          Aktif Üye Sayısı
                        </Text>
                        <Text className="text-green-500 text-base font-semibold">
                          {salonInfo.aktif_uye_sayisi} kişi
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </View>

            {/* Features */}
            {salonInfo.ozellikler && salonInfo.ozellikler.length > 0 && (
              <View className="mb-6">
                <Text className="text-white text-lg font-bold mb-4">
                  Özellikler
                </Text>

                <View className="flex-row flex-wrap gap-2">
                  {salonInfo.ozellikler.map((feature, index) => (
                    <View
                      key={index}
                      className="bg-[#3A4857] rounded-full px-4 py-2 flex-row items-center"
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color="#21BBD5"
                      />
                      <Text className="text-white text-sm ml-2">
                        {feature.Ad}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Description */}
            {salonInfo.aciklama && (
              <View className="mb-6">
                <Text className="text-white text-lg font-bold mb-4">
                  Salon Hakkında
                </Text>

                <View className="bg-[#3A4857] rounded-2xl p-6">
                  <Text className="text-gray-300 text-sm leading-6">
                    {salonInfo.aciklama}
                  </Text>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
