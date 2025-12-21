import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface PrivateLesson {
  id: string;
  studentName: string;
  time: string;
  date: string;
  goal: string;
  status: "scheduled" | "completed" | "cancelled";
  duration: string;
}

const API_BASE_URL = "http://10.0.2.2:5196";

export default function OzelDerslerScreen() {
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "scheduled" | "completed"
  >("all");
  const [privateLessons, setPrivateLessons] = useState<PrivateLesson[]>([]);

  useEffect(() => {
    fetchPrivateLessons();
  }, []);

  const fetchPrivateLessons = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(
        `${API_BASE_URL}/api/antrenor/OzelDers/ozel-derslerim`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (!response.ok) throw new Error("Özel dersler alınamadı");

      const data = await response.json();

      // Backend veri alanlarını frontend alanlarına eşleme
      const mappedLessons: PrivateLesson[] = data.map((item: any) => ({
        id: item.id,
        studentName: item.ozeldersler?.uye_adi || "Bilinmiyor", // Backend’de öğrenci adı alanı
        time: item.ders_saati?.replace(".", ":") || "00:00", // time format düzeltme
        date: item.ders_tarihi || "Tarih yok",
        goal: item.hedef || "-",
        status:
          item.ders_durum === "planlandi"
            ? "scheduled"
            : item.ders_durum === "tamamlandi"
            ? "completed"
            : "cancelled",
        duration: item.sure_dakika ? `${item.sure_dakika} dk` : "-",
      }));

      setPrivateLessons(mappedLessons);
    } catch (error) {
      console.error(error);
      Alert.alert("Hata", "Özel dersler yüklenemedi");
    }
  };

  const filteredLessons = privateLessons.filter((lesson) => {
    if (selectedFilter === "all") return true;
    return lesson.status === selectedFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "#21BBD5";
      case "completed":
        return "#10B981";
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
        backgroundColor: "#3A3D4A",
        borderLeftColor: getStatusColor(item.status),
      }}
    >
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

      <View className="flex-row items-center mb-3">
        <Ionicons name="flag-outline" size={16} color="#21BBD5" />
        <Text className="text-sm ml-2" style={{ color: "#D1D5DB" }}>
          Hedef: {item.goal}
        </Text>
      </View>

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
