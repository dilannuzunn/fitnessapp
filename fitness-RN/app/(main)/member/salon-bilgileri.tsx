import React from "react";
import { View, ScrollView, TouchableOpacity, Linking } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useSalonStore } from "@/store/salonStore";
import { Ionicons } from "@expo/vector-icons";

export default function SalonBilgileriScreen() {
  const { currentSalon, salons, loadSalons } = useSalonStore();

  React.useEffect(() => {
    if (salons.length === 0) {
      loadSalons();
    }
  }, []);

  const salonInfo = currentSalon ||
    salons[0] || {
      salon_id: 0,
      ad: "Yükleniyor...",
      telefon: "",
      e_posta: "",
      adres: "",
      kapasite: 0,
      aktif_uye_sayisi: 0,
      Qr_kod: "",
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
        title="Salon Bilgileri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
      >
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
                {salonInfo.e_posta || "Bilgi yok"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
          </TouchableOpacity>

          {/* Address */}
          <TouchableOpacity
            onPress={() => handleOpenMap(salonInfo.adres || "")}
            className="bg-[#3A4857] rounded-xl p-4 flex-row items-flex-start"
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
        </View>

        {/* Working Hours */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Çalışma Saatleri
          </Text>

          <View className="bg-[#3A4857] rounded-xl p-4 mb-3">
            <Text className="text-gray-400 text-sm mb-2">Hafta İçi</Text>
            <Text className="text-white text-base font-semibold">
              06:00 - 23:00
            </Text>
          </View>

          <View className="bg-[#3A4857] rounded-xl p-4">
            <Text className="text-gray-400 text-sm mb-2">Hafta Sonu</Text>
            <Text className="text-white text-base font-semibold">
              08:00 - 22:00
            </Text>
          </View>
        </View>

        {/* Amenities */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Salon Bilgileri
          </Text>

          <View className="bg-[#3A4857] rounded-2xl p-6">
            <Text className="text-gray-300 text-sm">
              Salon hakkında detaylı bilgi için lütfen bizimle iletişime geçin.
            </Text>
          </View>
        </View>
      </ScrollView>
      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
