// components/CreateProgramModal.tsx
import React, { useState } from "react";
import {
  Modal,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { Program, Exercise } from "@/contexts/ProgramContext";

interface CreateProgramModalProps {
  visible: boolean;
  onClose: () => void;
  onProgramCreated: () => void;
  onAddProgram?: (program: Program) => void;
}

// Tüm hareketlerin tek listesi
const allExercises = [
  // Full Body
  { name: "Burpees", category: "Full Body", color: "#4F93FF" },
  { name: "Mountain Climbers", category: "Full Body", color: "#4F93FF" },
  { name: "Jumping Jacks", category: "Full Body", color: "#4F93FF" },
  { name: "Plank", category: "Full Body", color: "#4F93FF" },
  { name: "High Knees", category: "Full Body", color: "#4F93FF" },
  { name: "Bear Crawl", category: "Full Body", color: "#4F93FF" },

  // Göğüs
  { name: "Push-ups", category: "Göğüs", color: "#21BBD5" },
  { name: "Bench Press", category: "Göğüs", color: "#21BBD5" },
  { name: "Chest Fly", category: "Göğüs", color: "#21BBD5" },
  { name: "Dips", category: "Göğüs", color: "#21BBD5" },
  { name: "Incline Press", category: "Göğüs", color: "#21BBD5" },
  { name: "Cable Fly", category: "Göğüs", color: "#21BBD5" },

  // Kollar
  { name: "Bicep Curls", category: "Kollar", color: "#4F93FF" },
  { name: "Tricep Dips", category: "Kollar", color: "#4F93FF" },
  { name: "Hammer Curls", category: "Kollar", color: "#4F93FF" },
  { name: "Overhead Press", category: "Kollar", color: "#4F93FF" },
  { name: "Close Grip Push-ups", category: "Kollar", color: "#4F93FF" },
  { name: "Tricep Extension", category: "Kollar", color: "#4F93FF" },

  // Bacaklar
  { name: "Squats", category: "Bacaklar", color: "#21BBD5" },
  { name: "Lunges", category: "Bacaklar", color: "#21BBD5" },
  { name: "Deadlifts", category: "Bacaklar", color: "#21BBD5" },
  { name: "Calf Raises", category: "Bacaklar", color: "#21BBD5" },
  { name: "Bulgarian Split Squats", category: "Bacaklar", color: "#21BBD5" },
  { name: "Leg Press", category: "Bacaklar", color: "#21BBD5" },

  // Sırt
  { name: "Pull-ups", category: "Sırt", color: "#4F93FF" },
  { name: "Rows", category: "Sırt", color: "#4F93FF" },
  { name: "Lat Pulldown", category: "Sırt", color: "#4F93FF" },
  { name: "Reverse Fly", category: "Sırt", color: "#4F93FF" },
  { name: "Shrugs", category: "Sırt", color: "#4F93FF" },

  // Karın
  { name: "Crunches", category: "Karın", color: "#21BBD5" },
  { name: "Russian Twists", category: "Karın", color: "#21BBD5" },
  { name: "Leg Raises", category: "Karın", color: "#21BBD5" },
  { name: "Bicycle Crunches", category: "Karın", color: "#21BBD5" },
  { name: "Dead Bug", category: "Karın", color: "#21BBD5" },
];

export default function CreateProgramModal({
  visible,
  onClose,
  onProgramCreated,
  onAddProgram,
}: CreateProgramModalProps) {
  const [programName, setProgramName] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);

  const toggleExercise = (exerciseName: string) => {
    setSelectedExercises((prev) => {
      if (prev.includes(exerciseName)) {
        return prev.filter((ex) => ex !== exerciseName);
      } else {
        return [...prev, exerciseName];
      }
    });
  };

  const handleCreateProgram = () => {
    if (!programName.trim()) {
      Alert.alert("Hata", "Program adı gereklidir!");
      return;
    }

    if (selectedExercises.length === 0) {
      Alert.alert("Hata", "En az bir hareket seçmelisiniz!");
      return;
    }

    // Seçilen hareketleri Exercise formatına çevir
    const exercises: Exercise[] = selectedExercises.map(
      (exerciseName, index) => {
        const exerciseData = allExercises.find(
          (ex) => ex.name === exerciseName
        );

        return {
          id: `ex-${index}-${Date.now()}`,
          name: exerciseName,
          category: exerciseData?.category || "Genel",
          sets: 3,
          reps: 12,
        };
      }
    );

    const newProgram: Program = {
      id: `template-${Date.now()}`,
      name: programName.trim(),
      description: `${selectedExercises.length} hareket içeren özel program`,
      exercises: exercises,
      duration: `${selectedExercises.length * 3} dakika`,
      difficulty: "Orta",
      category: "Özel Program",
      createdAt: new Date(),
      isTemplate: true,
    };

    if (onAddProgram) {
      onAddProgram(newProgram);
    }

    resetForm();
    onProgramCreated();
    onClose();

    Alert.alert(
      "Başarılı!",
      `"${programName}" programı oluşturuldu!\n${selectedExercises.length} hareket eklendi.\nHazır Programlar sekmesinde görüntüleyebilirsiniz.`
    );
  };

  const resetForm = () => {
    setProgramName("");
    setSelectedExercises([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/60 justify-center items-center p-4">
        <View className="bg-[#3A3D4A] rounded-2xl p-6 w-full h-[85%]">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-white text-xl font-bold">
              Program Oluştur
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              className="w-8 h-8 rounded-full bg-gray-600 items-center justify-center"
            >
              <Ionicons name="close" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Program Adı */}
          <View className="mb-4">
            <Text className="text-gray-300 text-sm mb-2 font-medium">
              Program Adı *
            </Text>
            <TextInput
              value={programName}
              onChangeText={setProgramName}
              placeholder="Örn: Kuvvet Antrenmanım"
              placeholderTextColor="#9CA3AF"
              className="bg-[#4A5568] text-white p-4 rounded-xl text-base border border-gray-600"
            />
          </View>

          {/* Seçilen Hareketler */}
          <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-3 mb-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-[#21BBD5] text-sm font-semibold">
                Seçilen: {selectedExercises.length} hareket
              </Text>
              {selectedExercises.length > 0 && (
                <Text className="text-gray-400 text-xs">
                  {selectedExercises.length * 3} dakika
                </Text>
              )}
            </View>
          </View>

          {/* Hareketler Başlığı */}
          <Text className="text-white text-lg font-bold mb-4">
            Tüm Hareketler ({allExercises.length})
          </Text>

          {/* Hareketler Listesi */}
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {allExercises.map((exercise, index) => {
              const isSelected = selectedExercises.includes(exercise.name);
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => toggleExercise(exercise.name)}
                  className={`flex-row items-center p-4 rounded-xl mb-2 border-2 ${
                    isSelected
                      ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                      : "bg-[#4A5568] border-gray-600"
                  }`}
                  activeOpacity={0.8}
                >
                  {/* Sol taraf */}
                  <View className="flex-1">
                    <Text
                      className={`text-base font-semibold ${
                        isSelected ? "text-white" : "text-gray-300"
                      }`}
                    >
                      {exercise.name}
                    </Text>
                    <Text
                      className="text-xs font-medium mt-1"
                      style={{ color: exercise.color }}
                    >
                      {exercise.category} • 3 set x 12 tekrar
                    </Text>
                  </View>

                  {/* Sağ taraf - Seçim ikonu */}
                  <View className="ml-3">
                    {isSelected ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#21BBD5"
                      />
                    ) : (
                      <Ionicons
                        name="add-circle-outline"
                        size={24}
                        color="#6B7280"
                      />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Alt Butonlar */}
          <View className="flex-row gap-3 mt-4">
            <TouchableOpacity
              onPress={handleClose}
              className="flex-1 bg-gray-600 p-4 rounded-xl"
            >
              <Text className="text-white text-center font-medium text-base">
                İptal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCreateProgram}
              className={`flex-1 p-4 rounded-xl ${
                programName.trim() && selectedExercises.length > 0
                  ? "bg-[#21BBD5]"
                  : "bg-gray-500"
              }`}
              disabled={!programName.trim() || selectedExercises.length === 0}
            >
              <Text className="text-white text-center font-medium text-base">
                Oluştur ({selectedExercises.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
