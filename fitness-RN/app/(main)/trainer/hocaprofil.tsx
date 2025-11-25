// app/(main)/trainer/hocaprofil.tsx
import React from "react";
import { View, ScrollView, TouchableOpacity, Image } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";

export default function HocaProfilScreen() {
  // Trainer profile data
  const trainerProfile = {
    name: "Ayşe Demir",
    email: "ayse.demir@fitnesscenter.com",
    phone: "0500 000 00 00",
    experience: "5 yıl",
    gender: "Kadın",
    birthDate: "15/03/1990",
    hourlyRate: "250",
    activeMembers: "32",
    experienceYears: "5",
    specialties: [
      "Functional Training",
      "HIIT",
      "Yoga",
      "Pilates",
      "Strength Training",
      "Nutrition Coaching",
    ],
    certificates: "ACSM Certified Personal Trainer, Nutrition Specialist",
    availableDays: ["Pazartesi", "Perşembe", "Pazar"],
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Belirtilmemiş";
    const [day, month, year] = dateString.split("/");
    return `${day}.${month}.${year}`;
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Profil" showBackButton={true} showMenuButton={false} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View className="items-center py-8 px-6">
          {/* Avatar */}
          <View className="w-20 h-20 rounded-full mb-4 overflow-hidden">
            <Image
              source={
                trainerProfile.gender &&
                (trainerProfile.gender.toLowerCase() === "kadın" ||
                  trainerProfile.gender.toLowerCase() === "woman")
                  ? require("@/assets/images/woman.png")
                  : require("@/assets/images/man.png")
              }
              className="w-20 h-20 rounded-full"
              resizeMode="cover"
            />
          </View>

          {/* Name and Role */}
          <Text className="text-white text-xl font-bold mb-1">
            {trainerProfile.name}
          </Text>
          <Text className="text-[#21BBD5] text-sm mb-1">Kişisel Antrenör</Text>
          <Text className="text-gray-400 text-xs">
            Başlangıç: 12.03.2019 • {trainerProfile.experience} deneyim
          </Text>

          {/* Edit Button */}
          <TouchableOpacity className="bg-[#21BBD5] px-6 py-2 rounded-full mt-4">
            <Text className="text-white text-sm font-medium">Düzenle</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View className="flex-row px-6 mb-8">
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              ₺{trainerProfile.hourlyRate}
            </Text>
            <Text className="text-gray-400 text-sm">Saatlik</Text>
          </View>
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              {trainerProfile.activeMembers}
            </Text>
            <Text className="text-gray-400 text-sm">Aktif Üye</Text>
          </View>
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              {trainerProfile.experienceYears}yo
            </Text>
            <Text className="text-gray-400 text-sm">Deneyim</Text>
          </View>
        </View>

        {/* Profile Details */}
        <View className="px-6 space-y-4">
          {/* Ad Soyad */}
          <View className="flex-row items-center py-3">
            <Ionicons name="person" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium">
                Ad Soyad
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.name}
              </Text>
            </View>
          </View>

          {/* E-posta */}
          <View className="flex-row items-center py-3">
            <Ionicons name="mail" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium">
                E-posta
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.email}
              </Text>
            </View>
          </View>

          {/* Deneyim */}
          <View className="flex-row items-center py-3">
            <Ionicons name="trophy" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium">
                Deneyim
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.experience} deneyim
              </Text>
            </View>
          </View>

          {/* Doğum tarihi */}
          <View className="flex-row items-center py-3">
            <Ionicons name="calendar" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium">
                Doğum tarihi
              </Text>
              <Text className="text-white text-base">
                {formatDate(trainerProfile.birthDate)}
              </Text>
            </View>
          </View>

          {/* Telefon numarası */}
          <View className="flex-row items-center py-3">
            <Ionicons name="call" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium">
                Telefon numarası
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.phone}
              </Text>
            </View>
          </View>

          {/* Uzmanlık Alanları */}
          <View className="flex-row items-start py-3">
            <Ionicons name="fitness" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Uzmanlık Alanları
              </Text>
              <View className="flex-row flex-wrap">
                {trainerProfile.specialties.map((specialty, index) => (
                  <View
                    key={index}
                    className="bg-[#4F93FF26] border border-[#4F93FF4D] rounded-full px-3 py-1 mr-2 mb-2"
                  >
                    <Text className="text-[#4F93FF] text-xs">{specialty}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Sertifikalar */}
          <View className="flex-row items-start py-3">
            <Ionicons name="school" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium">
                Sertifikalar
              </Text>
              <Text className="text-white text-base leading-5 mt-1">
                {trainerProfile.certificates}
              </Text>
            </View>
          </View>

          {/* Müsaitlik Durumu */}
          <View className="flex-row items-start py-3">
            <Ionicons name="calendar-outline" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Müsaitlik Durumu
              </Text>
              <View className="flex-row flex-wrap">
                {[
                  "Pazartesi",
                  "Salı",
                  "Çarşamba",
                  "Perşembe",
                  "Cuma",
                  "Cumartesi",
                  "Pazar",
                ].map((day, index) => {
                  const isAvailable =
                    trainerProfile.availableDays.includes(day);
                  return (
                    <View
                      key={index}
                      className={`rounded-full px-3 py-1 mr-2 mb-2 border ${
                        isAvailable
                          ? "bg-[#21BBD526] border-[#21BBD54D]"
                          : "bg-[#6B728033] border-[#6B72804D]"
                      }`}
                    >
                      <Text
                        className="text-xs"
                        style={{
                          color: isAvailable ? "#21BBD5" : "#6B7280",
                        }}
                      >
                        {day}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Bildirimler açık/kapalı */}
          <View className="flex-row items-center justify-between py-3">
            <View className="flex-row items-center flex-1">
              <Ionicons name="notifications" size={20} color="#21BBD5" />
              <View className="ml-4">
                <Text className="text-[#21BBD5] text-sm font-medium">
                  Bildirimler aç/kapat
                </Text>
              </View>
            </View>
            <View className="w-12 h-6 bg-[#21BBD5] rounded-full p-1">
              <View className="w-4 h-4 bg-white rounded-full ml-auto" />
            </View>
          </View>
        </View>

        {/* Bottom Actions */}
        <View className="px-6 py-8 space-y-4">
          <TouchableOpacity className="flex-row items-center py-3">
            <Ionicons name="shield-checkmark" size={20} color="#21BBD5" />
            <Text className="text-[#21BBD5] text-base ml-4">
              Privacy Policy
            </Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center py-3">
            <Ionicons name="settings" size={20} color="#21BBD5" />
            <Text className="text-[#21BBD5] text-base ml-4">Ayarlar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="profile" />
    </View>
  );
}
