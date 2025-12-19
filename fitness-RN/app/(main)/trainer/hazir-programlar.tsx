// app/(main)/trainer/hazir-programlar.tsx
import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import { useAuthStore } from "@/store/authStore";
import { router } from "expo-router";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useProgramStore } from "@/store/programStore";

interface Exercise {
  id: string;
  name: string;
  category: string;
}

interface Program {
  id: string;
  name: string;
  exercises: Exercise[];
  createdAt: Date;
}

const exerciseCategories = [
  { title: "Full Body", color: "#4F93FF" },
  { title: "Göğüs", color: "#21BBD5" },
  { title: "Kollar", color: "#4F93FF" },
  { title: "Bacaklar", color: "#21BBD5" },
  { title: "Sırt", color: "#4F93FF" },
  { title: "Karın", color: "#21BBD5" },
];

export default function HazirProgramlarScreen() {
  const { templatePrograms, deleteTemplate, programs, saveAsTemplate } =
    useProgramStore();
  const { clearAuth } = useAuthStore();
  const [expandedPrograms, setExpandedPrograms] = useState<string[]>([]);

  console.log("🏠 Hazır programlar sayfası yüklendi");
  console.log("📊 Template programs:", templatePrograms);
  console.log("🔢 Template programs sayısı:", templatePrograms.length);

  const toggleProgram = (programId: string) => {
    setExpandedPrograms((prev) =>
      prev.includes(programId)
        ? prev.filter((id) => id !== programId)
        : [...prev, programId]
    );
  };

  const handleDeleteProgram = (programId: string) => {
    Alert.alert(
      "Hazır Program Sil",
      "Bu hazır programı silmek istediğinizden emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: () => deleteTemplate(programId),
        },
      ]
    );
  };

  const handleSaveAsTemplate = (programId: string) => {
    Alert.alert(
      "Hazır Program Olarak Kaydet",
      "Bu programı hazır program olarak kaydetmek istiyor musunuz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Kaydet",
          onPress: () => {
            saveAsTemplate(programId);
            Alert.alert(
              "Başarılı",
              "Program hazır programlar olarak kaydedildi!"
            );
          },
        },
      ]
    );
  };

  const getCategoryColor = (category: string) => {
    const categoryObj = exerciseCategories.find(
      (cat) => cat.title === category
    );
    return categoryObj?.color || "#9CA3AF";
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const groupExercisesByCategory = (exercises: Exercise[]) => {
    return exercises.reduce((acc, exercise) => {
      if (!acc[exercise.category]) {
        acc[exercise.category] = [];
      }
      acc[exercise.category].push(exercise);
      return acc;
    }, {} as { [key: string]: Exercise[] });
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Hazır Programlar" showBackButton={true} />

      {/* Çıkış Butonu (Trainer) */}
      <TouchableOpacity
        onPress={async () => {
          await clearAuth();
          router.replace("/(auth)/otp");
        }}
        className="absolute top-16 right-6 z-50 px-4 py-4"
      >
        <Text className="text-[#21BBD5] font-semibold text-base">Çıkış</Text>
      </TouchableOpacity>

      {/* Header Stats */}
      <View className="px-5 pt-5 pb-2.5">
        <View className="bg-[#3A3D4A] rounded-2xl p-5 flex-row justify-between items-center">
          <View>
            <Text className="text-white text-2xl font-bold">
              {templatePrograms.length}
            </Text>
            <Text className="text-gray-400 text-sm">Hazır Program</Text>
          </View>

          <TouchableOpacity
            className="bg-sky-400 rounded-xl px-4 py-2 flex-row items-center"
            onPress={() => router.push("/(main)/trainer/antrenman-takibi")}
          >
            <Ionicons name="add" size={16} color="white" />
            <Text className="text-white text-xs font-semibold ml-1">
              Yeni Program
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-5 pb-24">
          {/* Normal Programlardan Hazır Program Oluşturma */}
          {programs.length > 0 && (
            <View className="mb-6">
              <Text className="text-white text-lg font-semibold mb-3">
                Mevcut Programlar
              </Text>
              {programs.slice(0, 3).map((program) => (
                <View
                  key={program.id}
                  className="bg-[#3A3D4A] rounded-xl p-4 mb-2 flex-row justify-between items-center"
                >
                  <View className="flex-1">
                    <Text className="text-white font-medium">
                      {program.name}
                    </Text>
                    <Text className="text-gray-400 text-xs">
                      {program.exercises.length} hareket
                    </Text>
                  </View>
                  <TouchableOpacity
                    className="bg-green-500/20 px-3 py-1 rounded-lg"
                    onPress={() => handleSaveAsTemplate(program.id)}
                  >
                    <Text className="text-green-400 text-xs font-medium">
                      Hazır Program Yap
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Hazır Programlar Başlığı */}
          <Text className="text-white text-lg font-semibold mb-4">
            Hazır Programlar
          </Text>

          {templatePrograms.length === 0 ? (
            <View className="bg-[#3A3D4A] rounded-2xl p-10 items-center border border-[#4A5568] border-dashed mt-10">
              <Ionicons name="fitness-outline" size={48} color="#9CA3AF" />
              <Text className="text-gray-400 text-lg font-semibold mt-4 text-center">
                Henüz hazır program yok
              </Text>
              <Text className="text-gray-500 text-sm mt-2 text-center">
                Antrenman takibi sayfasından yeni program oluşturun
              </Text>
              <TouchableOpacity
                className="bg-sky-400 rounded-xl px-5 py-3 mt-4"
                onPress={() => router.push("/(main)/trainer/antrenman-takibi")}
              >
                <Text className="text-white text-sm font-semibold">
                  Program Oluştur
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            templatePrograms.map((program) => {
              const isExpanded = expandedPrograms.includes(program.id);
              const exercisesByCategory = groupExercisesByCategory(
                program.exercises
              );

              return (
                <View key={program.id} className="mb-4">
                  <TouchableOpacity
                    className={`bg-[#3A3D4A] rounded-2xl p-5 border ${
                      isExpanded ? "border-sky-400/40" : "border-[#4A5568]"
                    }`}
                    onPress={() => toggleProgram(program.id)}
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="text-white text-lg font-semibold mb-1">
                          {program.name}
                        </Text>
                        <Text className="text-gray-400 text-xs">
                          {program.exercises.length} hareket •{" "}
                          {formatDate(program.createdAt)}
                        </Text>
                      </View>

                      <View className="flex-row items-center">
                        <TouchableOpacity
                          className="mr-3"
                          onPress={(e) => {
                            e.stopPropagation();
                            handleDeleteProgram(program.id);
                          }}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={20}
                            color="#EF4444"
                          />
                        </TouchableOpacity>
                        <Ionicons
                          name={isExpanded ? "chevron-up" : "chevron-down"}
                          size={20}
                          color="#87CEEB"
                        />
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Program Detayları */}
                  {isExpanded && (
                    <View className="bg-[#2A2C38] rounded-xl mt-2 p-4 border border-[#4A5568]">
                      {Object.entries(exercisesByCategory).map(
                        ([category, exercises]: [string, Exercise[]]) => (
                          <View key={category} className="mb-4">
                            <View className="flex-row items-center mb-3">
                              <View
                                className="w-8 h-8 rounded-lg items-center justify-center mr-2"
                                style={{
                                  backgroundColor:
                                    getCategoryColor(category) + "20",
                                }}
                              >
                                <Ionicons
                                  name="fitness-outline"
                                  size={16}
                                  color={getCategoryColor(category)}
                                />
                              </View>
                              <Text
                                className="text-base font-semibold mr-2"
                                style={{ color: getCategoryColor(category) }}
                              >
                                {category}
                              </Text>
                              <Text className="text-gray-400 text-xs">
                                {exercises.length} hareket
                              </Text>
                            </View>

                            <View className="flex-row flex-wrap">
                              {exercises.map((exercise: Exercise) => (
                                <View
                                  key={exercise.id}
                                  className="border rounded-lg p-2 mr-2 mb-2"
                                  style={{
                                    backgroundColor:
                                      getCategoryColor(category) + "15",
                                    borderColor:
                                      getCategoryColor(category) + "30",
                                  }}
                                >
                                  <Text
                                    className="text-xs font-medium"
                                    style={{
                                      color: getCategoryColor(category),
                                    }}
                                  >
                                    {exercise.name}
                                  </Text>
                                </View>
                              ))}
                            </View>
                          </View>
                        )
                      )}
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
