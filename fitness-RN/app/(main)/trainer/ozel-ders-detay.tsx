import React, { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface LessonSession {
  id: string;
  date: string;
  time: string;
  goal: string;
  status: "scheduled" | "completed";
  notes?: string;
  studentName?: string;
}

const API_BASE_URL = "http://10.0.2.2:5000";

export default function OzelDersDetayScreen() {
  const { studentName } = useLocalSearchParams<{ studentName: string }>();
  const [lessonSessions, setLessonSessions] = useState<LessonSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchScheduledLessons();
  }, []);

  const fetchScheduledLessons = async () => {
    try {
      setIsLoading(true);

      const token = await AsyncStorage.getItem("authToken");
      console.log("🔐 Fetching scheduled lessons with token:", token);

      const response = await fetch(
        `${API_BASE_URL}/api/antrenor/OzelDers/planlanmis`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      console.log("📊 API Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ API Error details:", errorText);
        throw new Error(`Planlanmış dersler alınamadı: ${response.status}`);
      }

      const data = await response.json();
      console.log("✅ Scheduled lessons data received:", data);

      // Backend'den gelen veri formatını frontend formatına çevir
      const mappedLessons: LessonSession[] = data.map((item: any) => {
        const startDate = new Date(item.Baslangic);

        return {
          id: item.RandevuId?.toString() || Math.random().toString(),
          studentName: item.Uye || "Bilinmiyor",
          time: startDate.toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          date: startDate.toLocaleDateString("tr-TR"),
          goal: "Özel antrenman",
          status: "scheduled" as const,
        };
      });

      setLessonSessions(mappedLessons);
    } catch (error) {
      console.error("❌ Fetch scheduled lessons error:", error);
      Alert.alert("Hata", `Planlanmış dersler yüklenemedi: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Eğer öğrenci adı belirtilmişse sadece o öğrencinin derslerini göster
  const filteredLessons = studentName
    ? lessonSessions.filter((lesson) =>
        lesson.studentName?.toLowerCase().includes(studentName.toLowerCase())
      )
    : lessonSessions;

  const getStatusColor = (status: string) => {
    return status === "scheduled" ? "#8B5CF6" : "#10B981";
  };

  const renderLessonCard = (item: LessonSession) => (
    <View
      key={item.id}
      style={{
        backgroundColor: "#3A4857",
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
      }}
    >
      {/* Lesson Detayları */}
      <View>
        <Text
          style={{
            color: "white",
            fontSize: 18,
            fontWeight: "bold",
            marginBottom: 4,
          }}
        >
          {item.studentName || studentName}
        </Text>
        <Text
          style={{
            color: "#9CA3AF",
            fontSize: 14,
            marginBottom: 8,
          }}
        >
          {item.date} • {item.time}
        </Text>

        {/* Hedef */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Ionicons name="flag-outline" size={14} color="#21BBD5" />
          <Text
            style={{
              color: "#D1D5DB",
              fontSize: 13,
              marginLeft: 6,
            }}
          >
            Hedef: {item.goal}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#2A2C38" }}>
      <PageHeader
        title="Derslerim"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Özel Derslerim Başlığı */}
        <View
          style={{
            marginHorizontal: 24,
            marginTop: 20,
            marginBottom: 24,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 20,
              fontWeight: "bold",
            }}
          >
            Özel Derslerim
          </Text>
        </View>

        {/* Dersler Listesi */}
        <View style={{ marginHorizontal: 24, marginBottom: 100 }}>
          {isLoading ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                padding: 40,
              }}
            >
              <Text style={{ color: "#9CA3AF", textAlign: "center" }}>
                Planlanmış dersler yükleniyor...
              </Text>
            </View>
          ) : filteredLessons.length === 0 ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                padding: 40,
              }}
            >
              <Ionicons name="calendar-outline" size={64} color="#6B7280" />
              <Text
                style={{
                  color: "#9CA3AF",
                  textAlign: "center",
                  marginTop: 16,
                }}
              >
                {studentName
                  ? `${studentName} için planlanmış ders bulunamadı`
                  : "Henüz planlanmış ders bulunmuyor"}
              </Text>
            </View>
          ) : (
            filteredLessons.map(renderLessonCard)
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="lessons" />
    </View>
  );
}
