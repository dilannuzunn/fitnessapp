import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import TrainerAvailabilityScheduler from "@/components/TrainerAvailabilityScheduler";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTrainerPrivateLessonStore } from "@/store/trainer/trainerPrivateLessonStore";
import { trainerAvailabilityService } from "@/services/trainer/trainerAvailabilityService";
import type { TrainerPrivateLesson } from "@/services/trainer/trainerPrivateLessonService";

export default function OzelDerslerScreen() {
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "scheduled" | "completed" | "cancelled" | "tamamlandi"
  >("all");
  const {
    privateLessons,
    loading: isLoading,
    loadPrivateLessons,
    loadScheduledLessons,
  } = useTrainerPrivateLessonStore();
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [availabilitySchedule, setAvailabilitySchedule] = useState<any[]>([]);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [isSavingAvailability, setIsSavingAvailability] = useState(false);
  const [refreshScheduler, setRefreshScheduler] = useState(0);

  // MOCK: Antrenörün aylık özel ders saati ve kalan kota
  const [monthlyPrivateLessonHours, setMonthlyPrivateLessonHours] =
    useState(16); // Aylık toplam limit
  const [usedLessonHours, setUsedLessonHours] = useState(6); // Şu ana kadar kullanılan saat
  const [refreshing, setRefreshing] = useState(false);
  const remainingHours = monthlyPrivateLessonHours - usedLessonHours;

  // MOCK: Antrenörün çalışma günleri (backend'den gelecek)
  const [trainerWorkingDays, setTrainerWorkingDays] = useState<string[]>([
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
  ]);

  useEffect(() => {
    loadPrivateLessons();
    loadAvailabilityData();
  }, [loadPrivateLessons]);

  // Modal açıldığında SADECE kota yükle, component'i reset etme
  useEffect(() => {
    if (showAvailabilityModal) {
      loadQuotaOnly();
    }
  }, [showAvailabilityModal]);

  // SADECE kota bilgisini güncelle
  const loadQuotaOnly = async () => {
    try {
      setIsLoadingAvailability(true);
      const haftalikProgram =
        await trainerAvailabilityService.getWeeklyAvailability();
      setMonthlyPrivateLessonHours(haftalikProgram.ToplamKotaSaat);
      setUsedLessonHours(haftalikProgram.HarcananSaat);
    } catch (error) {
      console.error("❌ Error loading quota:", error);
    } finally {
      setIsLoadingAvailability(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadPrivateLessons();
      await loadAvailabilityData();
    } finally {
      setRefreshing(false);
    }
  }, [loadPrivateLessons]);

  // Backend'den müsaitlik ve çalışma günü verilerini yükle
  const loadAvailabilityData = async () => {
    try {
      setIsLoadingAvailability(true);

      // Çalışma günlerini yükle
      const workingDays = await trainerAvailabilityService.getWorkingDays();
      if (workingDays.length > 0) {
        setTrainerWorkingDays(workingDays);
      }

      // Haftalık müsaitlik programını yükle
      const haftalikProgram =
        await trainerAvailabilityService.getWeeklyAvailability();

      // Quota bilgilerini güncelle
      setMonthlyPrivateLessonHours(haftalikProgram.ToplamKotaSaat);
      setUsedLessonHours(haftalikProgram.HarcananSaat);

      console.log("✅ Availability data loaded successfully");
    } catch (error) {
      console.error("❌ Error loading availability data:", error);
      // Hata olursa MOCK veriyle devam et
    } finally {
      setIsLoadingAvailability(false);
    }
  };

  const handleSaveAvailability = async () => {
    try {
      if (!availabilitySchedule || availabilitySchedule.length === 0) {
        Alert.alert("Uyarı", "Lütfen en az bir zaman aralığı ekleyin");
        return;
      }

      setIsSavingAvailability(true);

      // Backend'e kaydet
      await trainerAvailabilityService.saveWeeklyAvailability(
        availabilitySchedule,
      );

      Alert.alert("Başarılı", "Müsaitlik takvimiz başarıyla kaydedildi");

      // Scheduler'ı refresh ettir, modal'ı kapat, quota güncelle
      setRefreshScheduler((prev) => prev + 1);
      setShowAvailabilityModal(false);
    } catch (error) {
      console.error("Error saving availability:", error);
      const errorMessage =
        (error as any)?.response?.data?.message ||
        (error as any)?.message ||
        "Müsaitlik takvimi kaydedilirken bir hata oluştu.";
      Alert.alert("Hata", errorMessage);
    } finally {
      setIsSavingAvailability(false);
    }
  };

  const filteredLessons = privateLessons.filter((lesson) => {
    if (selectedFilter === "all") return true;

    if (selectedFilter === "completed") {
      // Onaylandı: status === "completed" ve ders tarihi henüz gelecekte
      if (lesson.status !== "completed") return false;
      // En son slot'ın end time'ı gelecekte mi?
      if (lesson.slots.length > 0) {
        const lastSlot = lesson.slots[lesson.slots.length - 1];
        const endDateTime = new Date(lastSlot.endDateTime);
        return endDateTime > new Date();
      }
      return true;
    }

    if (selectedFilter === "tamamlandi") {
      // Tamamlandı: status === "completed" ve ders tarihi geçmişte
      if (lesson.status !== "completed") return false;
      // En son slot'ın end time'ı geçmişte mi?
      if (lesson.slots.length > 0) {
        const lastSlot = lesson.slots[lesson.slots.length - 1];
        const endDateTime = new Date(lastSlot.endDateTime);
        return endDateTime <= new Date();
      }
      return false;
    }

    return lesson.status === selectedFilter;
  });

  const getStatusText = (status: string, lesson?: TrainerPrivateLesson) => {
    switch (status) {
      case "scheduled":
        return "Planlandı";
      case "completed":
        // Ders tarihine göre "Onaylandı" veya "Tamamlandı" döndür
        if (lesson && lesson.slots.length > 0) {
          const lastSlot = lesson.slots[lesson.slots.length - 1];
          const endDateTime = new Date(lastSlot.endDateTime);
          return endDateTime > new Date() ? "Onaylandı" : "Tamamlandı";
        }
        return "Onaylandı";
      case "cancelled":
        return "İptal";
      default:
        return "Bilinmiyor";
    }
  };

  const renderLessonCard = ({ item }: { item: TrainerPrivateLesson }) => (
    <TouchableOpacity
      className="rounded-2xl mb-4 bg-[#3A4857] overflow-hidden border border-[#4A5568]"
      onPress={() => {
        router.push({
          pathname: "/(main)/trainer/ozel-ders-detay",
          params: {
            studentName: item.studentName,
            randevuIds: item.randevuIds.join(","),
            slotsJson: JSON.stringify(item.slots),
            status: item.status,
          },
        });
      }}
      activeOpacity={0.7}
    >
      {/* Üst Başlık */}
      <View className="bg-[#2A2C38] px-5 py-3 flex-row justify-between items-center border-b border-[#4A5568]">
        <View className="flex-1">
          <Text className="text-lg font-bold text-white">
            {item.studentName}
          </Text>
        </View>
        <View
          className={`px-3 py-1 rounded-full ${
            item.status === "scheduled"
              ? "bg-[#21BBD5]/20"
              : item.status === "completed"
                ? "bg-[#10B981]/20"
                : "bg-red-500/20"
          }`}
        >
          <Text
            className={`text-xs font-semibold ${
              item.status === "scheduled"
                ? "text-[#21BBD5]"
                : item.status === "completed"
                  ? "bg-green-500/20 text-[#10B981]"
                  : "text-red-400"
            }`}
          >
            {getStatusText(item.status, item)}
          </Text>
        </View>
      </View>

      {/* İçerik */}
      <View className="px-5 py-4">
        {/* Toplam Süre */}
        <View className="flex-row items-center">
          <View className="bg-[#21BBD5]/20 rounded-lg p-3 mr-4 w-14 h-14 items-center justify-center">
            <Ionicons name="time-outline" size={24} color="#21BBD5" />
          </View>
          <View className="flex-1">
            <Text className="text-gray-400 text-xs mb-1">
              Toplam Ders Saati
            </Text>
            <Text className="text-white font-semibold">
              {item.totalDuration}
            </Text>
          </View>
        </View>
      </View>

      {/* Alt Buton */}
      {item.status === "scheduled" && (
        <View className="px-5 py-3 bg-[#21BBD5]/10 border-t border-[#4A5568]">
          <Text className="text-[#21BBD5] text-xs font-semibold text-center">
            Detayları görmek ve onay vermek için dokun
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Özel Dersler"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#21BBD5"
          />
        }
      >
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

        {/* Filtre Butonları */}
        <View className="mb-4 flex-row items-center">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
          >
            {[
              {
                key: "all",
                label: "Tümü",
                count: privateLessons.length,
              },
              {
                key: "scheduled",
                label: "Planlandı",
                count: privateLessons.filter((l) => l.status === "scheduled")
                  .length,
              },
              {
                key: "completed",
                label: "Onaylandı",
                count: privateLessons.filter((l) => {
                  if (l.status !== "completed") return false;
                  if (l.slots.length > 0) {
                    const lastSlot = l.slots[l.slots.length - 1];
                    const endDateTime = new Date(lastSlot.endDateTime);
                    return endDateTime > new Date();
                  }
                  return true;
                }).length,
              },
              {
                key: "cancelled",
                label: "İptal",
                count: privateLessons.filter((l) => l.status === "cancelled")
                  .length,
              },
              {
                key: "tamamlandi",
                label: "Tamamlandı",
                count: privateLessons.filter((l) => {
                  if (l.status !== "completed") return false;
                  if (l.slots.length > 0) {
                    const lastSlot = l.slots[l.slots.length - 1];
                    const endDateTime = new Date(lastSlot.endDateTime);
                    return endDateTime <= new Date();
                  }
                  return false;
                }).length,
              },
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
                  className={`text-xs font-semibold whitespace-nowrap ${
                    selectedFilter === filter.key
                      ? "text-white"
                      : "text-gray-400"
                  }`}
                >
                  {filter.label} ({filter.count})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          {/* Scroll Indicator Ok */}
          <View className="pr-3">
            <Ionicons name="chevron-forward" size={20} color="#21BBD5" />
          </View>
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
                  : selectedFilter === "scheduled"
                    ? "Planlandı ders bulunmuyor"
                    : selectedFilter === "completed"
                      ? "Onaylanan ders bulunmuyor"
                      : selectedFilter === "cancelled"
                        ? "İptal edilen ders bulunmuyor"
                        : "Tamamlanan ders bulunmuyor"}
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
            <TouchableOpacity
              onPress={() => setShowAvailabilityModal(false)}
              disabled={isSavingAvailability}
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-white">
              Müsaitlik Ayarla
            </Text>
            <TouchableOpacity
              onPress={handleSaveAvailability}
              disabled={isSavingAvailability}
            >
              {isSavingAvailability ? (
                <ActivityIndicator color="#21BBD5" />
              ) : (
                <Text className="text-base font-bold text-[#21BBD5]">
                  Kaydet
                </Text>
              )}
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
              onDeleteSuccess={loadAvailabilityData}
              refreshTrigger={refreshScheduler}
            />
          </ScrollView>
        </View>
      </Modal>

      <RoleBasedBottomNav role="trainer" activeTab="lessons" />
    </View>
  );
}
