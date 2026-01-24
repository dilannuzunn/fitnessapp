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
  const {
    privateLessons: lessonSessions,
    loading: isLoading,
    loadScheduledLessons,
  } = useTrainerPrivateLessonStore();

  useEffect(() => {
    loadScheduledLessons();
  }, []);

  // Eğer öğrenci adı belirtilmişse sadece o öğrencinin derslerini göster
  const filteredLessons = studentName
    ? lessonSessions.filter((lesson) =>
        lesson.studentName?.toLowerCase().includes(studentName.toLowerCase()),
      )
    : lessonSessions;

  const getStatusColor = (status: string) => {
    return status === "scheduled" ? "#8B5CF6" : "#10B981";
  };

  const renderLessonCard = (item: TrainerPrivateLesson) => (
    <View key={item.id} className="bg-[#3A4857] rounded-2xl p-5 mb-4">
      {/* Lesson Detayları */}
      <View>
        <Text className="text-white text-lg font-bold mb-1">
          {item.studentName || studentName}
        </Text>
        <Text className="text-gray-400 text-sm mb-2">
          {item.date} • {item.time}
        </Text>

        {/* Hedef */}
        <View className="flex-row items-center">
          <Ionicons name="flag-outline" size={14} color="#21BBD5" />
          <Text className="text-gray-300 text-xs ml-1.5">
            Hedef: {item.goal}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Derslerim"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Özel Derslerim Başlığı */}
        <View className="mx-6 mt-5 mb-6">
          <Text className="text-white text-xl font-bold">Özel Derslerim</Text>
        </View>

        {/* Dersler Listesi */}
        <View className="mx-6 mb-24">
          {isLoading ? (
            <View className="flex-1 justify-center items-center py-10">
              <Text className="text-gray-400 text-center">
                Planlanmış dersler yükleniyor...
              </Text>
            </View>
          ) : filteredLessons.length === 0 ? (
            <View className="flex-1 justify-center items-center py-10">
              <Ionicons name="calendar-outline" size={64} color="#6B7280" />
              <Text className="text-gray-400 text-center mt-4">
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
