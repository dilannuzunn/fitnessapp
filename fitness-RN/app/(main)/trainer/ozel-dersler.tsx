// app/(main)/trainer/ozel-dersler.tsx
import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";

interface PrivateLesson {
  id: string;
  studentName: string;
  time: string;
  date: string;
  goal: string;
  status: "scheduled" | "completed" | "cancelled";
  duration: string;
}

export default function OzelDerslerScreen() {
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "scheduled" | "completed"
  >("all");

  const privateLessons: PrivateLesson[] = [
    {
      id: "1",
      studentName: "Elif Yılmaz",
      time: "18:00",
      date: "Bugün",
      goal: "Yağ oranı azaltma",
      status: "scheduled",
      duration: "60 dk",
    },
    {
      id: "2",
      studentName: "Ahmet Kaya",
      time: "10:00",
      date: "Yarın",
      goal: "Postür düzeltme",
      status: "scheduled",
      duration: "45 dk",
    },
    {
      id: "3",
      studentName: "Zeynep Demir",
      time: "14:30",
      date: "Cuma",
      goal: "Kas geliştirme",
      status: "scheduled",
      duration: "60 dk",
    },
    {
      id: "4",
      studentName: "Mehmet Özkan",
      time: "16:00",
      date: "Dün",
      goal: "Rehabilitasyon",
      status: "completed",
      duration: "45 dk",
    },
  ];

  const filteredLessons = privateLessons.filter((lesson) => {
    if (selectedFilter === "all") return true;
    return lesson.status === selectedFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "#21BBD5"; // Üye paneli mavi
      case "completed":
        return "#10B981"; // Üye paneli yeşil
      case "cancelled":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "scheduled":
        return "Planlandı";
      case "completed":
        return "Tamamlandı";
      case "cancelled":
        return "İptal";
      default:
        return "Bilinmiyor";
    }
  };

  const renderLessonCard = ({ item }: { item: PrivateLesson }) => (
    <View
      className="rounded-2xl p-5 mb-4 border-l-4"
      style={{
        backgroundColor: "#3A3D4A", // Üye paneli card rengi
        borderLeftColor: getStatusColor(item.status),
      }}
    >
      {/* Üst Kısım - İsim ve Detay Butonu */}
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="text-lg font-bold mb-1" style={{ color: "white" }}>
            {item.studentName}
          </Text>
          <Text className="text-sm" style={{ color: "#9CA3AF" }}>
            {item.date} • {item.time}
          </Text>
        </View>

        <TouchableOpacity
          className="px-4 py-2 rounded-full"
          style={{ backgroundColor: getStatusColor(item.status) }}
          onPress={() => {
            router.push({
              pathname: "/(main)/trainer/ozel-ders-detay",
              params: {
                studentName: item.studentName,
                studentId: item.id,
              },
            });
          }}
        >
          <Text className="text-white text-xs font-semibold">Detay</Text>
        </TouchableOpacity>
      </View>

      {/* Orta Kısım - Hedef */}
      <View className="flex-row items-center mb-3">
        <Ionicons name="flag-outline" size={16} color="#21BBD5" />
        <Text className="text-sm ml-2" style={{ color: "#D1D5DB" }}>
          Hedef: {item.goal}
        </Text>
      </View>

      {/* Alt Kısım - Süre ve Durum */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={16} color="#9CA3AF" />
          <Text className="text-sm ml-1" style={{ color: "#9CA3AF" }}>
            {item.duration}
          </Text>
        </View>

        <View
          className="px-3 py-1 rounded-2xl"
          style={{ backgroundColor: getStatusColor(item.status) + "20" }}
        >
          <Text
            className="text-xs font-medium"
            style={{ color: getStatusColor(item.status) }}
          >
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Özel Dersler"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* İstatistik Kartları */}
        <View className="flex-row mx-6 mt-5 mb-5 justify-between">
          <View
            className="rounded-xl p-4 flex-1 mr-2"
            style={{ backgroundColor: "#3A3D4A" }}
          >
            <View className="flex-row items-center justify-between">
              <View>
                <Text
                  className="text-2xl font-bold"
                  style={{ color: "#21BBD5" }}
                >
                  {
                    privateLessons.filter((l) => l.status === "scheduled")
                      .length
                  }
                </Text>
                <Text className="text-xs" style={{ color: "#9CA3AF" }}>
                  Planlanmış
                </Text>
              </View>
              <Ionicons name="calendar-outline" size={24} color="#21BBD5" />
            </View>
          </View>

          <View
            className="rounded-xl p-4 flex-1 ml-2"
            style={{ backgroundColor: "#3A3D4A" }}
          >
            <View className="flex-row items-center justify-between">
              <View>
                <Text
                  className="text-2xl font-bold"
                  style={{ color: "#10B981" }}
                >
                  {
                    privateLessons.filter((l) => l.status === "completed")
                      .length
                  }
                </Text>
                <Text className="text-xs" style={{ color: "#9CA3AF" }}>
                  Tamamlanan
                </Text>
              </View>
              <Ionicons
                name="checkmark-circle-outline"
                size={24}
                color="#10B981"
              />
            </View>
          </View>
        </View>

        {/* Filtre Butonları */}
        <View className="flex-row mx-6 mb-5">
          {[
            { key: "all", label: "Tümü" },
            { key: "scheduled", label: "Planlanmış" },
            { key: "completed", label: "Tamamlanan" },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setSelectedFilter(filter.key as any)}
              className="px-5 py-2.5 rounded-full mr-3"
              style={{
                backgroundColor:
                  selectedFilter === filter.key ? "#21BBD5" : "#3A3D4A",
              }}
            >
              <Text
                className="text-sm font-medium"
                style={{
                  color: selectedFilter === filter.key ? "white" : "#9CA3AF",
                }}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dersler Listesi */}
        <View className="mx-6 mb-24">
          {filteredLessons.length > 0 ? (
            <FlatList
              data={filteredLessons}
              renderItem={renderLessonCard}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          ) : (
            <View className="items-center justify-center py-15">
              <View className="w-20 h-20 rounded-full mb-4 overflow-hidden">
                <LinearGradient
                  colors={["#21BBD5", "#4F93FF"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="flex-1 items-center justify-center"
                >
                  <Ionicons name="person-outline" size={40} color="white" />
                </LinearGradient>
              </View>
              <Text
                className="text-lg font-semibold mb-2 text-center"
                style={{ color: "#9CA3AF" }}
              >
                Henüz özel ders yok
              </Text>
              <Text
                className="text-sm text-center"
                style={{ color: "#6B7280", lineHeight: 20 }}
              >
                {selectedFilter === "all"
                  ? "Özel dersler eklendiğinde burada görünecek"
                  : `${
                      selectedFilter === "scheduled"
                        ? "Planlanmış"
                        : "Tamamlanan"
                    } ders bulunmuyor`}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="lessons" />
    </View>
  );
}
