import React, { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useTrainerPrivateLessonStore } from "@/store/trainer/trainerPrivateLessonStore";
import type { TrainerPrivateLesson } from "@/services/trainer/trainerPrivateLessonService";

export default function OzelDersDetayScreen() {
  const { studentName } = useLocalSearchParams<{ studentName: string }>();
  const { privateLessons: lessonSessions, loading: isLoading, loadScheduledLessons } =
    useTrainerPrivateLessonStore();

  useEffect(() => {
    loadScheduledLessons();
  }, []);

  // Eğer öğrenci adı belirtilmişse sadece o öğrencinin derslerini göster
  const filteredLessons = studentName
    ? lessonSessions.filter((lesson) =>
        lesson.studentName?.toLowerCase().includes(studentName.toLowerCase())
      )
    : lessonSessions;

  const getStatusColor = (status: string) => {
    return status === "scheduled" ? "#8B5CF6" : "#10B981";
  };

  const renderLessonCard = (item: TrainerPrivateLesson) => (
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
