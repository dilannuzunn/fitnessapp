import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import { Ionicons } from "@expo/vector-icons";
import {
  privateLessonService,
  PrivateLessonResponse as PrivateLesson,
} from "@/services/admin/randevuService";

export default function OzelDerslerScreen() {
  const [activeTab, setActiveTab] = useState<
    "Hepsi" | "Planlandı" | "Onaylandı" | "İptal Edildi"
  >("Hepsi");

  const [privateLessons, setPrivateLessons] = useState<PrivateLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPrivateLessons();
  }, []);

  const loadPrivateLessons = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await privateLessonService.getAllPrivateLessons();
      setPrivateLessons(data);
    } catch (err) {
      console.error("Error loading private lessons:", err);
      setError("Özel dersler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const filteredLessons = privateLessons.filter((lesson) => {
    if (activeTab === "Hepsi") return true;
    return lesson.status === activeTab;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Planlandı":
        return "#06B6D4"; // Cyan açık
      case "Onaylandı":
        return "#0EA5E9"; // Sky blue
      case "İptal Edildi":
        return "#3B82F6"; // Blue
      default:
        return "#06B6D4"; // Cyan
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Planlandı":
        return "time-outline";
      case "Onaylandı":
        return "checkmark-circle";
      case "İptal Edildi":
        return "close-circle";
      default:
        return "ellipsis-horizontal";
    }
  };

  const tabs = ["Hepsi", "Planlandı", "Onaylandı", "İptal Edildi"] as const;

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Özel Dersler"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Segmented Control */}
      <View className="mx-6 mt-6 mb-4">
        <View className="bg-[#3A4857] rounded-xl p-2 flex-row">
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              className={`flex-1 py-3 rounded-lg ${
                activeTab === tab ? "bg-[#21BBD5]" : "bg-transparent"
              }`}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                className={`text-center font-medium text-sm ${
                  activeTab === tab ? "text-white" : "text-gray-400"
                }`}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Lessons List */}
      {loading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#21BBD5" />
          <Text className="text-gray-400 mt-4">Dersler yükleniyor...</Text>
        </View>
      )}

      {!loading && error && (
        <ScrollView className="flex-1 mx-6 mt-6">
          <View className="bg-red-900 rounded-2xl p-5 mb-6">
            <Text className="text-red-200 text-center">{error}</Text>
            <TouchableOpacity
              className="bg-red-700 px-4 py-2 rounded-lg mt-3"
              onPress={loadPrivateLessons}
            >
              <Text className="text-white text-center font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {!loading && (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32 }}
        >
          {filteredLessons.length > 0 ? (
            <View className="gap-3">
              {filteredLessons.map((lesson) => (
                <View
                  key={lesson.id}
                  className="bg-gradient-to-r from-[#3A4857] to-[#2D3748] rounded-2xl p-5 border-l-4 border-t border-r border-b"
                  style={{
                    borderLeftColor: getStatusColor(lesson.status),
                    borderTopColor: getStatusColor(lesson.status) + "30",
                    borderRightColor: getStatusColor(lesson.status) + "30",
                    borderBottomColor: getStatusColor(lesson.status) + "30",
                  }}
                >
                  {/* Top Row: Date, Time, Status */}
                  <View className="flex-row items-center justify-between mb-4">
                    <View className="flex-row items-center flex-1">
                      <View
                        className="w-12 h-12 rounded-xl items-center justify-center mr-3"
                        style={{
                          backgroundColor: getStatusColor(lesson.status) + "20",
                        }}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={24}
                          color={getStatusColor(lesson.status)}
                        />
                      </View>
                      <View className="flex-1">
                        <Text className="text-white font-bold text-base">
                          {lesson.date}
                        </Text>
                        <Text className="text-[#21BBD5] font-semibold text-sm">
                          {lesson.time}
                        </Text>
                      </View>
                    </View>
                    <View
                      className="px-3 py-1.5 rounded-full flex-row items-center"
                      style={{
                        backgroundColor: getStatusColor(lesson.status) + "20",
                      }}
                    >
                      <Ionicons
                        name={getStatusIcon(lesson.status)}
                        size={14}
                        color={getStatusColor(lesson.status)}
                        style={{ marginRight: 4 }}
                      />
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: getStatusColor(lesson.status) }}
                      >
                        {lesson.status}
                      </Text>
                    </View>
                  </View>

                  {/* Member Info */}
                  <View className="bg-[#1F2937]/50 rounded-xl p-3 mb-3">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="person-circle"
                        size={20}
                        color="#21BBD5"
                      />
                      <View className="ml-3 flex-1">
                        <Text className="text-gray-400 text-xs mb-1">Üye</Text>
                        <Text className="text-white font-semibold">
                          {lesson.member}
                        </Text>
                        {lesson.memberPhone && (
                          <Text className="text-gray-500 text-xs mt-1">
                            {lesson.memberPhone}
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>

                  {/* Trainer Info */}
                  <View className="bg-[#1F2937]/50 rounded-xl p-3">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="person-circle"
                        size={20}
                        color="#10B981"
                      />
                      <View className="ml-3 flex-1">
                        <Text className="text-gray-400 text-xs mb-1">
                          Antrenör
                        </Text>
                        <Text className="text-white font-semibold">
                          {lesson.trainer}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View className="flex-1 items-center justify-center mt-20">
              <View className="w-20 h-20 rounded-full bg-[#3A4857] items-center justify-center mb-6">
                <Ionicons name="calendar-outline" size={40} color="#6B7280" />
              </View>
              <Text className="text-gray-300 text-lg font-semibold mb-2">
                Ders Yok
              </Text>
              <Text className="text-gray-500 text-sm text-center max-w-xs">
                {activeTab === "Hepsi"
                  ? "Henüz özel ders bulunmuyor"
                  : `"${activeTab}" durumunda ders bulunmuyor`}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
