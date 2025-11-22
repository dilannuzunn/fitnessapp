// app/(main)/trainer/hocaprofil.tsx
import React from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function HocaProfilScreen() {
  const trainerInfo = {
    name: "Ayşe Demir",
    phone: "0500 000 00 00",
    experience: "5 yıl",
    email: "ayse.demir@fitnesscenter.com",
    specialties: [
      "Functional Training",
      "HIIT",
      "Yoga",
      "Pilates",
      "Strength Training",
      "Nutrition Coaching",
    ],
    certificates: "ACSM Certified Personal Trainer, Nutrition Specialist",
    hourlyRate: "250",
    availableDays: ["Pazartesi", "Perşembe", "Pazar"],
  };

  const allDays = [
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
    "Pazar",
  ];

  const handleLogout = () => {
    Alert.alert(
      "Çıkış Yap",
      "Hesabınızdan çıkmak istediğinizden emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Çıkış Yap",
          style: "destructive",
          onPress: () => router.replace("/(auth)/otp"),
        },
      ]
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: "#2A2C38" }}>
      <PageHeader title="Profilim" showBackButton={true} />

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {/* Profil Kartı */}
        <View
          className="rounded-3xl p-6 mt-4 mb-6"
          style={{ backgroundColor: "#3A3D4A" }}
        >
          {/* Avatar ve İsim */}
          <View className="items-center mb-6">
            <View className="w-24 h-24 rounded-full overflow-hidden mb-4">
              <LinearGradient
                colors={["#4F93FF", "#21BBD5"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="flex-1 items-center justify-center"
              >
                <Text className="text-white text-2xl font-bold">
                  {trainerInfo.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </Text>
              </LinearGradient>
            </View>
            <Text className="text-white text-xl font-bold mb-1">
              {trainerInfo.name}
            </Text>
            <Text className="text-sm font-medium" style={{ color: "#21BBD5" }}>
              Kişisel Antrenör
            </Text>
            <Text className="text-sm" style={{ color: "#9CA3AF" }}>
              {trainerInfo.experience} deneyim
            </Text>
          </View>

          {/* İstatistikler */}
          <View className="flex-row mb-6">
            <View
              className="flex-1 items-center rounded-2xl py-4 mr-2"
              style={{ backgroundColor: "#2A2C38" }}
            >
              <Text className="text-lg font-bold" style={{ color: "#4F93FF" }}>
                ₺{trainerInfo.hourlyRate}
              </Text>
              <Text className="text-xs" style={{ color: "#9CA3AF" }}>
                Saatlik Ücret
              </Text>
            </View>
            <View
              className="flex-1 items-center rounded-2xl py-4 mx-1"
              style={{ backgroundColor: "#2A2C38" }}
            >
              <Text className="text-lg font-bold" style={{ color: "#21BBD5" }}>
                32
              </Text>
              <Text className="text-xs" style={{ color: "#9CA3AF" }}>
                Aktif Üye
              </Text>
            </View>
            <View
              className="flex-1 items-center rounded-2xl py-4 ml-2"
              style={{ backgroundColor: "#2A2C38" }}
            >
              <Text className="text-lg font-bold" style={{ color: "#4F93FF" }}>
                5
              </Text>
              <Text className="text-xs" style={{ color: "#9CA3AF" }}>
                Yıl Deneyim
              </Text>
            </View>
          </View>

          {/* İletişim */}
          <View className="mb-6">
            <Text className="text-white text-base font-semibold mb-3">
              İletişim Bilgileri
            </Text>
            <View className="flex-row items-center mb-3">
              <View
                className="w-8 h-8 rounded-lg items-center justify-center mr-3"
                style={{ backgroundColor: "#4F93FF33" }}
              >
                <Ionicons name="call" size={16} color="#4F93FF" />
              </View>
              <Text className="text-sm flex-1" style={{ color: "#D1D5DB" }}>
                {trainerInfo.phone}
              </Text>
            </View>
            <View className="flex-row items-center">
              <View
                className="w-8 h-8 rounded-lg items-center justify-center mr-3"
                style={{ backgroundColor: "#21BBD533" }}
              >
                <Ionicons name="mail" size={16} color="#21BBD5" />
              </View>
              <Text className="text-sm flex-1" style={{ color: "#D1D5DB" }}>
                {trainerInfo.email}
              </Text>
            </View>
          </View>

          {/* Uzmanlık Alanları */}
          <View className="mb-6">
            <Text className="text-white text-base font-semibold mb-3">
              Uzmanlık Alanları
            </Text>
            <View className="flex-row flex-wrap">
              {trainerInfo.specialties.map((specialty, index) => (
                <View
                  key={index}
                  className="px-3 py-2 rounded-full mr-2 mb-2 border"
                  style={{
                    backgroundColor: "#4F93FF26",
                    borderColor: "#4F93FF4D",
                  }}
                >
                  <Text
                    className="text-xs font-medium"
                    style={{ color: "#4F93FF" }}
                  >
                    {specialty}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Sertifikalar */}
          <View className="mb-6">
            <Text className="text-white text-base font-semibold mb-3">
              Sertifikalar
            </Text>
            <Text
              className="text-sm"
              style={{ color: "#D1D5DB", lineHeight: 20 }}
            >
              {trainerInfo.certificates}
            </Text>
          </View>

          {/* Müsaitlik Durumu */}
          <View>
            <Text className="text-white text-base font-semibold mb-3">
              Müsaitlik Durumu
            </Text>
            <View className="flex-row flex-wrap">
              {allDays.map((day, index) => {
                const isAvailable = trainerInfo.availableDays.includes(day);
                return (
                  <View
                    key={index}
                    className="px-3 py-2 rounded-full border mr-2 mb-2"
                    style={{
                      backgroundColor: isAvailable ? "#21BBD526" : "#6B728033",
                      borderColor: isAvailable ? "#21BBD54D" : "#6B72804D",
                    }}
                  >
                    <Text
                      className="text-xs font-medium"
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

        {/* Çıkış Yap */}
        <TouchableOpacity
          className="rounded-2xl p-4 mb-20 flex-row items-center justify-center border"
          style={{
            backgroundColor: "#EF444433",
            borderColor: "#EF44444D",
          }}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text
            className="text-base font-medium ml-2"
            style={{ color: "#EF4444" }}
          >
            Çıkış Yap
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="profile" />
    </View>
  );
}
