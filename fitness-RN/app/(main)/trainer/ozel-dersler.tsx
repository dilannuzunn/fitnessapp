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
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { apiClient } from "../../../services/apiClient";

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
  const [privateLessons, setPrivateLessons] = useState<PrivateLesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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
    fetchPrivateLessons();
  }, []);

  const fetchPrivateLessons = async () => {
    try {
      setIsLoading(true);

      const data = await apiClient.get<any[]>(
        "/antrenor/OzelDers/ozel-derslerim"
      );
      console.log("✅ Private lessons data received:", data);

      // Backend'den gelen veri formatını kontrol et ve frontend formatına çevir
      const mappedLessons: PrivateLesson[] = data.map((item: any) => {
        // Backend'den gelen format: { RandevuId, Baslangic, Bitis, Antrenor, Uye, Durum }
        const startDate = new Date(item.Baslangic);
        const endDate = new Date(item.Bitis);

        return {
          id: item.RandevuId?.toString() || Math.random().toString(),
          studentName: item.Uye || "Bilinmiyor",
          time: startDate.toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          date: startDate.toLocaleDateString("tr-TR"),
          goal: "Özel antrenman", // Backend'de hedef alanı yok
          status:
            item.Durum === 0 || item.Durum === "beklemede"
              ? "scheduled"
              : item.Durum === 1 || item.Durum === "onaylandi"
              ? "completed"
              : "cancelled",
          duration:
            Math.round(
              (endDate.getTime() - startDate.getTime()) / (1000 * 60)
            ) + " dk",
        };
      });

      setPrivateLessons(mappedLessons);
    } catch (error) {
      console.error("❌ Fetch private lessons error:", error);
      Alert.alert("Hata", `Özel dersler yüklenemedi: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAvailability = () => {
    // MOCK: Backend'e kaydet
    console.log("MOCK - Müsaitlik kaydedildi:", availabilitySchedule);
    Alert.alert(
      "Başarılı",
      `${availabilitySchedule.length} saat müsaitlik kaydedildi (Mock)`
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
      style={{
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        backgroundColor: "#3A3D4A",
        borderLeftWidth: 4,
        borderLeftColor: getStatusColor(item.status),
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              marginBottom: 4,
              color: "white",
            }}
          >
            {item.studentName}
          </Text>
          <Text style={{ fontSize: 14, color: "#9CA3AF" }}>
            {item.date} • {item.time}
          </Text>
        </View>

        <TouchableOpacity
          style={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: getStatusColor(item.status),
          }}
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
          <Text style={{ color: "white", fontSize: 12, fontWeight: "600" }}>
            Detay
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}
      >
        <Ionicons name="flag-outline" size={16} color="#21BBD5" />
        <Text style={{ fontSize: 14, marginLeft: 8, color: "#D1D5DB" }}>
          Hedef: {item.goal}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Ionicons name="time-outline" size={16} color="#9CA3AF" />
          <Text style={{ fontSize: 14, marginLeft: 4, color: "#9CA3AF" }}>
            {item.duration}
          </Text>
        </View>

        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 4,
            borderRadius: 16,
            backgroundColor: getStatusColor(item.status) + "20",
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: getStatusColor(item.status),
            }}
          >
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#2A2C38" }}>
      <PageHeader
        title="Özel Dersler"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Üst Banner - Müsaitlik Ayarla */}
        <View style={{ marginHorizontal: 24, marginTop: 20, marginBottom: 10 }}>
          <TouchableOpacity
            style={{
              borderRadius: 16,
              padding: 20,
              overflow: "hidden",
            }}
            onPress={() => setShowAvailabilityModal(true)}
          >
            <LinearGradient
              colors={["#21BBD5", "#4F93FF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
              }}
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 18, fontWeight: "bold", color: "white" }}
                >
                  Müsaitlik Takvimi
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: "rgba(255,255,255,0.9)",
                    marginTop: 4,
                  }}
                >
                  Aylık {monthlyPrivateLessonHours} saat • Kalan:{" "}
                  {remainingHours} saat
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: "rgba(255,255,255,0.7)",
                    marginTop: 2,
                  }}
                >
                  Haftalık müsaitlik programınızı belirleyin
                </Text>
              </View>
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: "rgba(255,255,255,0.2)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="calendar" size={24} color="white" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* İstatistik Kartları */}
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 24,
            marginTop: 20,
            marginBottom: 20,
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              borderRadius: 12,
              padding: 16,
              flex: 1,
              marginRight: 8,
              backgroundColor: "#3A3D4A",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: "bold",
                    color: "#21BBD5",
                  }}
                >
                  {
                    privateLessons.filter((l) => l.status === "scheduled")
                      .length
                  }
                </Text>
                <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
                  Planlanmış
                </Text>
              </View>
              <Ionicons name="calendar-outline" size={24} color="#21BBD5" />
            </View>
          </View>

          <View
            style={{
              borderRadius: 12,
              padding: 16,
              flex: 1,
              marginLeft: 8,
              backgroundColor: "#3A3D4A",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: "bold",
                    color: "#10B981",
                  }}
                >
                  {
                    privateLessons.filter((l) => l.status === "completed")
                      .length
                  }
                </Text>
                <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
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
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 24,
            marginBottom: 20,
          }}
        >
          {[
            { key: "all", label: "Tümü" },
            { key: "scheduled", label: "Planlanmış" },
            { key: "completed", label: "Tamamlanan" },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setSelectedFilter(filter.key as any)}
              style={{
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderRadius: 20,
                marginRight: 12,
                backgroundColor:
                  selectedFilter === filter.key ? "#21BBD5" : "#3A3D4A",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: selectedFilter === filter.key ? "white" : "#9CA3AF",
                }}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dersler Listesi */}
        <View style={{ marginHorizontal: 24, marginBottom: 96 }}>
          {isLoading ? (
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 60,
              }}
            >
              <Text
                style={{ fontSize: 16, color: "#9CA3AF", textAlign: "center" }}
              >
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
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 60,
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  marginBottom: 16,
                  overflow: "hidden",
                }}
              >
                <LinearGradient
                  colors={["#21BBD5", "#4F93FF"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="person-outline" size={40} color="white" />
                </LinearGradient>
              </View>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  marginBottom: 8,
                  textAlign: "center",
                  color: "#9CA3AF",
                }}
              >
                Henüz özel ders yok
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  textAlign: "center",
                  color: "#6B7280",
                  lineHeight: 20,
                }}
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

      {/* Müsaitlik Modal */}
      <Modal
        visible={showAvailabilityModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={{ flex: 1, backgroundColor: "#2A2C38" }}>
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              padding: 24,
              borderBottomWidth: 1,
              borderBottomColor: "#4A5568",
            }}
          >
            <TouchableOpacity onPress={() => setShowAvailabilityModal(false)}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text style={{ fontSize: 18, fontWeight: "bold", color: "white" }}>
              Müsaitlik Ayarla
            </Text>
            <TouchableOpacity onPress={handleSaveAvailability}>
              <Text
                style={{ fontSize: 16, fontWeight: "bold", color: "#21BBD5" }}
              >
                Kaydet
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flex: 1, padding: 24 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Bilgilendirme */}
            <View
              style={{
                backgroundColor: "#21BBD5",
                borderRadius: 12,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <Text
                style={{ fontSize: 16, fontWeight: "bold", color: "white" }}
              >
                Aylık Özel Ders Kotanız
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  marginTop: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 28,
                    fontWeight: "bold",
                    color: "white",
                  }}
                >
                  {remainingHours}
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    color: "rgba(255,255,255,0.9)",
                    marginLeft: 4,
                  }}
                >
                  / {monthlyPrivateLessonHours} saat kaldı
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: "rgba(255,255,255,0.9)",
                  marginTop: 8,
                }}
              >
                Kullanılan: {usedLessonHours} saat • Kalan: {remainingHours}{" "}
                saat
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.8)",
                  marginTop: 12,
                }}
              >
                Aşağıda haftalık müsaitlik programınızı belirleyin. Bu zaman
                dilimlerinde üyeler size ders talebi gönderebilir.
              </Text>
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
