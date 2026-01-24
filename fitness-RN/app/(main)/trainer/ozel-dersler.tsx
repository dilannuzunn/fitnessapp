import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import TrainerAvailabilityScheduler from "@/components/TrainerAvailabilityScheduler";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTrainerPrivateLessonStore } from "@/store/trainer/trainerPrivateLessonStore";
import type { TrainerPrivateLesson } from "@/services/trainer/trainerPrivateLessonService";

export default function OzelDerslerScreen() {
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "scheduled" | "completed"
  >("all");
  const {
    privateLessons,
    loading: isLoading,
    loadPrivateLessons,
  } = useTrainerPrivateLessonStore();
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [availabilitySchedule, setAvailabilitySchedule] = useState<any[]>([]);

  // MOCK: Antrenörün aylık özel ders saati ve kalan kota
  const [monthlyPrivateLessonHours] = useState(16); // Aylık toplam limit
  const [usedLessonHours] = useState(6); // Şu ana kadar kullanılan saat
  const remainingHours = monthlyPrivateLessonHours - usedLessonHours;

  // MOCK: Antrenörün çalışma günleri (backend'den gelecek)
  const [trainerWorkingDays] = useState<string[]>([
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
  ]);

  useEffect(() => {
    loadPrivateLessons();
  }, []);

  const handleSaveAvailability = () => {
    // MOCK: Backend'e kaydet
    console.log("MOCK - Müsaitlik kaydedildi:", availabilitySchedule);
    Alert.alert(
      "Başarılı",
      `${availabilitySchedule.length} saat müsaitlik kaydedildi (Mock)`,
    );
    setShowAvailabilityModal(false);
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
        return "#4ECDC4";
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

  const renderLessonCard = ({ item }: { item: TrainerPrivateLesson }) => (
    <View className="rounded-2xl p-5 mb-4 bg-[#3A4857] border-l-4 border-l-[#21BBD5]">
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="text-lg font-bold mb-1 text-white">
            {item.studentName}
          </Text>
          <Text className="text-sm text-gray-400">
            {item.date} • {item.time}
          </Text>
        </View>

        <TouchableOpacity
          className="px-4 py-2 rounded-full bg-[#21BBD5]"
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
        <Text className="text-sm ml-2 text-gray-300">Hedef: {item.goal}</Text>
      </View>

      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={16} color="#9CA3AF" />
          <Text className="text-sm ml-1 text-gray-400">{item.duration}</Text>
        </View>

        <View className="px-3 py-1 rounded-full bg-[#21BBD5]/20">
          <Text className="text-xs font-medium text-[#21BBD5]">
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
        {/* Üst Banner - Müsaitlik Ayarla */}
        <View className="mx-6 mt-5 mb-5">
          <TouchableOpacity
            className="bg-[#3A4857] rounded-2xl p-5 flex-row items-center justify-between"
            onPress={() => setShowAvailabilityModal(true)}
          >
            <View className="flex-1">
              <Text className="text-white text-lg font-bold mb-1">
                Müsaitlik Takvimi
              </Text>
              <Text className="text-gray-400 text-sm mb-1">
                Aylık {monthlyPrivateLessonHours} saat • Kalan: {remainingHours}{" "}
                saat
              </Text>
              <Text className="text-gray-500 text-xs">
                Müsaitlik programınızı ayarlayın
              </Text>
            </View>
            <View className="bg-[#21BBD5]/20 rounded-xl p-3 ml-3">
              <Ionicons name="calendar-outline" size={24} color="#21BBD5" />
            </View>
          </TouchableOpacity>
        </View>

        {/* İstatistik Kartları */}
        <View className="flex-row mx-6 mb-5 gap-3">
          <View className="bg-[#3A4857] rounded-xl p-4 flex-1">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-bold text-[#21BBD5]">
                  {
                    privateLessons.filter((l) => l.status === "scheduled")
                      .length
                  }
                </Text>
                <Text className="text-xs text-gray-400 mt-1">Planlanmış</Text>
              </View>
              <Ionicons name="calendar-outline" size={20} color="#21BBD5" />
            </View>
          </View>

          <View className="bg-[#3A4857] rounded-xl p-4 flex-1">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-bold text-[#10B981]">
                  {
                    privateLessons.filter((l) => l.status === "completed")
                      .length
                  }
                </Text>
                <Text className="text-xs text-gray-400 mt-1">Tamamlanan</Text>
              </View>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color="#10B981"
              />
            </View>
          </View>
        </View>

        {/* Filtre Butonları */}
        <View className="flex-row mx-6 mb-4 gap-2">
          {[
            { key: "all", label: "Tümü" },
            { key: "scheduled", label: "Planlanmış" },
            { key: "completed", label: "Tamamlanan" },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setSelectedFilter(filter.key as any)}
              className={`px-4 py-2 rounded-lg ${
                selectedFilter === filter.key
                  ? "bg-[#21BBD5]"
                  : "bg-[#3A4857] border border-[#4A5568]"
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  selectedFilter === filter.key ? "text-white" : "text-gray-400"
                }`}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dersler Listesi */}
        <View className="mx-6 mb-24">
          {isLoading ? (
            <View className="items-center justify-center py-16">
              <Text className="text-base text-gray-400 text-center">
                Özel dersler yükleniyor...
              </Text>
            </View>
          ) : filteredLessons.length > 0 ? (
            <FlatList
              data={filteredLessons}
              renderItem={renderLessonCard}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          ) : (
            <View className="items-center justify-center py-16">
              <View className="w-16 h-16 rounded-full bg-[#21BBD5]/20 items-center justify-center mb-4">
                <Ionicons name="person-outline" size={32} color="#21BBD5" />
              </View>
              <Text className="text-lg font-semibold mb-2 text-center text-gray-400">
                Henüz özel ders yok
              </Text>
              <Text className="text-sm text-center text-gray-500 leading-5 px-4">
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

      {/* Müsaitlik Modal */}
      <Modal
        visible={showAvailabilityModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-[#2A2C38]">
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 py-6 border-b border-[#4A5568]">
            <TouchableOpacity onPress={() => setShowAvailabilityModal(false)}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-white">
              Müsaitlik Ayarla
            </Text>
            <TouchableOpacity onPress={handleSaveAvailability}>
              <Text className="text-base font-bold text-[#21BBD5]">Kaydet</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 px-6 py-6"
            showsVerticalScrollIndicator={false}
          >
            {/* Bilgilendirme */}
            <View className="bg-[#3A4857] rounded-2xl p-5 mb-5 border border-[#21BBD5]/20">
              <View className="flex-row items-start">
                <Ionicons name="information-circle" size={24} color="#21BBD5" />
                <View className="ml-3 flex-1">
                  <Text className="text-white font-bold mb-2">
                    Aylık Özel Ders Kotanız
                  </Text>
                  <View className="flex-row items-baseline mb-2">
                    <Text className="text-3xl font-bold text-[#21BBD5]">
                      {remainingHours}
                    </Text>
                    <Text className="text-sm text-gray-400 ml-1">
                      / {monthlyPrivateLessonHours} saat
                    </Text>
                  </View>
                  <Text className="text-xs text-gray-400">
                    Kullanılan: {usedLessonHours} saat
                  </Text>
                  <Text className="text-xs text-gray-500 mt-2">
                    Haftalık müsaitlik programınızı belirleyin
                  </Text>
                </View>
              </View>
            </View>

            {/* Takvim Bileşeni */}
            <TrainerAvailabilityScheduler
              onScheduleChange={setAvailabilitySchedule}
              workingDays={trainerWorkingDays}
            />
          </ScrollView>
        </View>
      </Modal>

      <RoleBasedBottomNav role="trainer" activeTab="lessons" />
    </View>
  );
}
