// components/CreateProgramModal.tsx
import React, { useState } from "react";
import {
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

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
  isTemplate?: boolean;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onProgramCreated: () => void;
  onAddProgram: (program: Omit<Program, "id" | "createdAt">) => void;
}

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
  },
];

export default function CreateProgramModal({
  visible,
  onClose,
  onProgramCreated,
  onAddProgram,
}: Props) {
  const [programName, setProgramName] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);

  const toggleExercise = (exerciseName: string, category: string) => {
    const exerciseId = `${category}-${exerciseName}`;
    const existingIndex = selectedExercises.findIndex(
      (e) => e.id === exerciseId
    );

    if (existingIndex > -1) {
      setSelectedExercises((prev) => prev.filter((e) => e.id !== exerciseId));
    } else {
      const newExercise: Exercise = {
        id: exerciseId,
        name: exerciseName,
        category: category,
      };
      setSelectedExercises((prev) => [...prev, newExercise]);
    }
  };

  const isExerciseSelected = (exerciseName: string, category: string) => {
    const exerciseId = `${category}-${exerciseName}`;
    return selectedExercises.some((e) => e.id === exerciseId);
  };

  const handleSaveProgram = () => {
    if (!programName.trim()) {
      Alert.alert("Hata", "Program adı boş olamaz!");
      return;
    }

    if (selectedExercises.length === 0) {
      Alert.alert("Hata", "En az bir hareket seçmelisiniz!");
      return;
    }

    console.log("💾 Program kaydediliyor...");
    console.log("📝 Program adı:", programName.trim());
    console.log("🏃 Exercises:", selectedExercises);
    console.log("🎯 isTemplate:", true);

    // Program'ı template olarak kaydet
    onAddProgram({
      name: programName.trim(),
      exercises: selectedExercises,
      isTemplate: true, // ÖNEMLİ: Bu mutlaka true olmalı
    });

    console.log("✅ onAddProgram çağrıldı!");

    // Başarı mesajı
    Alert.alert(
      "Başarılı",
      `"${programName.trim()}" hazır programı oluşturuldu!`,
      [
        {
          text: "Tamam",
          onPress: () => {
            // State'leri temizle
            setProgramName("");
            setSelectedExercises([]);
            // Modal'ı kapat
            onProgramCreated();
          },
        },
      ]
    );
  };

  const handleClose = () => {
    setProgramName("");
    setSelectedExercises([]);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.9)",
          justifyContent: "flex-end",
        }}
      >
        <View
          style={{
            backgroundColor: "#1E1E2E",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            maxHeight: "90%",
            flex: 1,
            paddingTop: 20,
          }}
        >
          {/* Modal Header */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 20,
              marginBottom: 20,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 20,
                fontWeight: "bold",
              }}
            >
              Hazır Program Oluştur
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#3A3D4A",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="close" size={20} color="white" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {/* Program Adı */}
            <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
              <Text
                style={{
                  color: "white",
                  fontSize: 16,
                  fontWeight: "600",
                  marginBottom: 12,
                }}
              >
                Hazır Program Adı
              </Text>
              <TextInput
                style={{
                  backgroundColor: "#2A2D3A",
                  borderRadius: 12,
                  padding: 16,
                  color: "white",
                  fontSize: 16,
                  borderWidth: 1,
                  borderColor: programName.trim() ? "#4F93FF" : "#3A3D4A",
                }}
                placeholder="Örn: Pazartesi Full Body"
                placeholderTextColor="#9CA3AF"
                value={programName}
                onChangeText={setProgramName}
                autoCapitalize="words"
              />
            </View>

            {/* Seçilen Hareketler Önizlemesi */}
            {selectedExercises.length > 0 && (
              <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "600",
                    marginBottom: 12,
                  }}
                >
                  Seçilen Hareketler ({selectedExercises.length})
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ flexDirection: "row" }}
                >
                  {selectedExercises.map((exercise) => (
                    <View
                      key={exercise.id}
                      style={{
                        backgroundColor: "#4F93FF20",
                        borderWidth: 1,
                        borderColor: "#4F93FF40",
                        borderRadius: 8,
                        padding: 8,
                        marginRight: 8,
                        flexDirection: "row",
                        alignItems: "center",
                        minWidth: 80,
                      }}
                    >
                      <Text
                        style={{
                          color: "#4F93FF",
                          fontSize: 12,
                          fontWeight: "500",
                          marginRight: 6,
                        }}
                      >
                        {exercise.name}
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          toggleExercise(exercise.name, exercise.category)
                        }
                      >
                        <Ionicons
                          name="close-circle"
                          size={16}
                          color="#4F93FF"
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Hareket Seçimi */}
            <View style={{ paddingHorizontal: 20 }}>
              <Text
                style={{
                  color: "white",
                  fontSize: 16,
                  fontWeight: "600",
                  marginBottom: 16,
                }}
              >
                Hareket Seç
              </Text>

              {exerciseCategories.map((category, categoryIndex) => (
                <View key={categoryIndex} style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      color: category.color,
                      fontSize: 14,
                      fontWeight: "600",
                      marginBottom: 12,
                    }}
                  >
                    {category.title}
                  </Text>

                  <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                    {category.exercises.map((exercise, exerciseIndex) => {
                      const isSelected = isExerciseSelected(
                        exercise,
                        category.title
                      );

                      return (
                        <TouchableOpacity
                          key={exerciseIndex}
                          style={{
                            backgroundColor: isSelected
                              ? category.color + "30"
                              : "#2A2D3A",
                            borderWidth: 1,
                            borderColor: isSelected
                              ? category.color
                              : "#3A3D4A",
                            borderRadius: 8,
                            padding: 10,
                            marginRight: 8,
                            marginBottom: 8,
                            flexDirection: "row",
                            alignItems: "center",
                          }}
                          onPress={() =>
                            toggleExercise(exercise, category.title)
                          }
                          activeOpacity={0.7}
                        >
                          <Text
                            style={{
                              color: isSelected ? category.color : "#D1D5DB",
                              fontSize: 12,
                              fontWeight: isSelected ? "600" : "400",
                            }}
                          >
                            {exercise}
                          </Text>
                          {isSelected && (
                            <Ionicons
                              name="checkmark-circle"
                              size={14}
                              color={category.color}
                              style={{ marginLeft: 6 }}
                            />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Kaydet Butonu - Sabit Alt Kısım */}
          <View
            style={{
              padding: 20,
              backgroundColor: "#1E1E2E",
              borderTopWidth: 1,
              borderTopColor: "#3A3D4A",
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor:
                  programName.trim() && selectedExercises.length > 0
                    ? "#87CEEB"
                    : "#3A3D4A",
                borderRadius: 12,
                padding: 16,
                alignItems: "center",
              }}
              onPress={handleSaveProgram}
              disabled={!programName.trim() || selectedExercises.length === 0}
              activeOpacity={0.8}
            >
              <Text
                style={{
                  color:
                    programName.trim() && selectedExercises.length > 0
                      ? "white"
                      : "#9CA3AF",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                Hazır Programı Kaydet ({selectedExercises.length} hareket)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
