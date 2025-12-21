import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";

interface LessonSession {
  id: string;
  date: string;
  time: string;
  goal: string;
  status: "scheduled" | "completed";
  notes?: string;
}

export default function OzelDersDetayScreen() {
  const { studentName } = useLocalSearchParams<{ studentName: string }>();

  // Bu öğrencinin ders geçmişi
  const lessonSessions: LessonSession[] = [
    {
      id: "1",
      date: "Bugün",
      time: "18:00",
      goal: "Yağ oranı azaltma",
      status: "scheduled",
    },
    {
      id: "2",
      date: "Yarın",
      time: "10:00",
      goal: "Yağ oranı azaltma",
      status: "scheduled",
    },
    {
      id: "3",
      date: "Cuma",
      time: "14:30",
      goal: "Yağ oranı azaltma",
      status: "scheduled",
    },
  ];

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
          {studentName}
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
        showMenuButton={true}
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
          {lessonSessions.map(renderLessonCard)}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="lessons" />
    </View>
  );
}
