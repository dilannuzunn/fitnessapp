import React from "react";
import { View, ScrollView, TouchableOpacity, Linking } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useSalonStorage } from "@/context/SalonStorageContext";
import { Ionicons } from "@expo/vector-icons";

export default function SalonBilgileriScreen() {
  const { salonInfo } = useSalonStorage();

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
            {salonInfo.name}
          </Text>
        </View>

        {/* Contact Section */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            İletişim Bilgileri
          </Text>

          {/* Phone */}
          <TouchableOpacity
            onPress={() => handleCall(salonInfo.phone)}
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
                {salonInfo.phone}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
          </TouchableOpacity>

          {/* Email */}
          <TouchableOpacity
            onPress={() => handleEmail(salonInfo.email)}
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
                {salonInfo.email}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
          </TouchableOpacity>

          {/* Address */}
          <TouchableOpacity
            onPress={() => handleOpenMap(salonInfo.address)}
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
                {salonInfo.address}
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
              {salonInfo.workingHours.weekdays}
            </Text>
          </View>

          <View className="bg-[#3A4857] rounded-xl p-4">
            <Text className="text-gray-400 text-sm mb-2">Hafta Sonu</Text>
            <Text className="text-white text-base font-semibold">
              {salonInfo.workingHours.weekend}
            </Text>
          </View>
        </View>

        {/* Amenities */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Salon Olanaklarımız
          </Text>

          <View className="bg-[#3A4857] rounded-2xl p-6">
            {salonInfo.amenities.map((amenity, index) => (
              <View key={index} className="flex-row items-center mb-4">
                <Ionicons
                  name="star"
                  size={20}
                  color="#21BBD5"
                  style={{ marginRight: 12 }}
                />
                <Text className="text-white text-base flex-1">{amenity}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
