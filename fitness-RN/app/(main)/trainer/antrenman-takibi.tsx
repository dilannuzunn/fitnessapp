// app/(main)/trainer/antrenman-takibi.tsx
import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import CreateProgramModal from "@/components/CreateProgramModal";
import { Ionicons } from "@expo/vector-icons";
import { usePrograms } from "@/contexts/ProgramContext";

const exerciseCategories = [
  {
    title: "Full Body",
    exercises: [
      "Burpees",
      "Mountain Climbers",
      "Jumping Jacks",
      "Plank",
      "High Knees",
      "Bear Crawl",
    ],
    color: "#4F93FF",
    icon: "body-outline",
  },
  {
    title: "Göğüs",
    exercises: [
      "Push-ups",
      "Bench Press",
      "Chest Fly",
      "Dips",
      "Incline Press",
      "Cable Fly",
    ],
    color: "#21BBD5",
    icon: "fitness-outline",
  },
  {
    title: "Kollar",
    exercises: [
      "Bicep Curls",
      "Tricep Dips",
      "Hammer Curls",
      "Overhead Press",
      "Close Grip Push-ups",
      "Tricep Extension",
    ],
    color: "#4F93FF",
    icon: "barbell-outline",
  },
  {
    title: "Bacaklar",
    exercises: [
      "Squats",
      "Lunges",
      "Deadlifts",
      "Calf Raises",
      "Bulgarian Split Squats",
      "Leg Press",
    ],
    color: "#21BBD5",
    icon: "walk-outline",
  },
  {
    title: "Sırt",
    exercises: [
      "Pull-ups",
      "Rows",
      "Lat Pulldown",
      "Deadlifts",
      "Reverse Fly",
      "Shrugs",
    ],
    color: "#4F93FF",
    icon: "shield-outline",
  },
  {
    title: "Karın",
    exercises: [
      "Crunches",
      "Plank",
      "Russian Twists",
      "Leg Raises",
      "Bicycle Crunches",
      "Dead Bug",
    ],
    color: "#21BBD5",
    icon: "ellipse-outline",
  },
];

export default function AntrenmanTakibiScreen() {
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const { addProgram } = usePrograms();

  return (
    <View className="flex-1 bg-slate-900">
      <PageHeader title="Antrenman Takibi" showBackButton={true} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Program Oluştur Butonu - Enhanced */}
        <View className="mx-6 mt-6">
          <TouchableOpacity
            className="rounded-3xl p-6 shadow-lg"
            style={{
              backgroundColor: "#21BBD5",
              shadowColor: "#21BBD5",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 20,
              elevation: 8,
            }}
            onPress={() => setIsCreateModalVisible(true)}
            activeOpacity={0.9}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-white text-xl font-bold mb-2">
                  Program Oluştur
                </Text>
                <Text className="text-white/80 text-base">
                  Yeni antrenman programı ekle
                </Text>
                <View className="flex-row items-center mt-3">
                  <View className="w-2 h-2 bg-white/60 rounded-full mr-2" />
                  <Text className="text-white/70 text-sm">Hızlı ve kolay</Text>
                </View>
              </View>
              <View className="w-14 h-14 bg-white/20 rounded-2xl items-center justify-center">
                <Ionicons name="add-circle" size={28} color="white" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats Section */}
        <View className="mx-6 mt-6 mb-2">
          <View className="flex-row justify-between">
            <View className="bg-slate-800 rounded-2xl p-4 flex-1 mr-2 border border-slate-700/50">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-sky-400 text-2xl font-bold">36</Text>
                <Ionicons name="fitness" size={20} color="#38bdf8" />
              </View>
              <Text className="text-gray-400 text-sm">Toplam Hareket</Text>
            </View>

            <View className="bg-slate-800 rounded-2xl p-4 flex-1 ml-2 border border-slate-700/50">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-cyan-400 text-2xl font-bold">6</Text>
                <Ionicons name="grid" size={20} color="#22d3ee" />
              </View>
              <Text className="text-gray-400 text-sm">Kategori</Text>
            </View>
          </View>
        </View>

        {/* Hareketler Bölümü - Enhanced */}
        <View className="mx-6 mt-8">
          <View className="flex-row items-center justify-between mb-6">
            <View>
              <Text className="text-white text-2xl font-bold">Hareketler</Text>
              <Text className="text-gray-400 text-base mt-1">
                Kategorilere göre düzenlenmiş
              </Text>
            </View>
            <View className="bg-slate-800 rounded-full p-2">
              <Ionicons name="options" size={20} color="#9ca3af" />
            </View>
          </View>

          {/* Kategoriler - Enhanced */}
          {exerciseCategories.map((category, index) => (
            <View key={index} className="mb-8">
              {/* Kategori Başlığı - Enhanced */}
              <View className="bg-slate-800 rounded-2xl p-4 mb-4 border border-slate-700/50">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <View
                      className="w-12 h-12 rounded-xl items-center justify-center mr-4"
                      style={{ backgroundColor: category.color + "20" }}
                    >
                      <Ionicons
                        name={category.icon as any}
                        size={24}
                        color={category.color}
                      />
                    </View>
                    <View>
                      <Text
                        className="text-lg font-bold"
                        style={{ color: category.color }}
                      >
                        {category.title}
                      </Text>
                      <Text className="text-gray-400 text-sm">
                        {category.exercises.length} hareket mevcut
                      </Text>
                    </View>
                  </View>
                  <View className="bg-slate-700 rounded-full px-3 py-1">
                    <Text className="text-gray-300 text-xs font-medium">
                      {category.exercises.length}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Hareket Listesi - Enhanced Grid */}
              <View className="flex-row flex-wrap -mx-1">
                {category.exercises.map((exercise, exerciseIndex) => (
                  <View key={exerciseIndex} className="w-1/2 px-1 mb-2">
                    <TouchableOpacity
                      className="bg-slate-800 rounded-2xl p-4 border border-slate-700/50"
                      style={{
                        shadowColor: category.color,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.1,
                        shadowRadius: 8,
                        elevation: 3,
                      }}
                      activeOpacity={0.8}
                    >
                      {/* Header */}
                      <View className="flex-row items-center justify-between mb-3">
                        <View
                          className="w-8 h-8 rounded-lg items-center justify-center"
                          style={{ backgroundColor: category.color + "20" }}
                        >
                          <View
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                        </View>
                        <Ionicons
                          name="add-circle-outline"
                          size={16}
                          color="#64748b"
                        />
                      </View>

                      {/* Content */}
                      <Text className="text-white text-sm font-semibold mb-1">
                        {exercise}
                      </Text>
                      <Text className="text-gray-500 text-xs">
                        {category.title} kategorisi
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Modal */}
      <CreateProgramModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
        onProgramCreated={() => setIsCreateModalVisible(false)}
        onAddProgram={addProgram}
      />

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
