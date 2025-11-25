// components/TabContent.tsx
import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

// components/TabContent.tsx başında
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

interface Props {
  activeTab: "exercises" | "programs";
  onTabChange: (tab: "exercises" | "programs") => void;
  programs: Program[];
  onDeleteProgram: (programId: string) => void;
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
    icon: "fitness-outline",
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
    icon: "body-outline",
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
    icon: "barbell-outline",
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
    icon: "walk-outline",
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
    icon: "fitness-outline",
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
    icon: "body-outline",
    color: "#21BBD5",
  },
];

// Props sadece exercises için gerekli olanları tut
interface Props {
  // Tab logic'i kaldırıldı - sadece exercises gösterilecek
}

export default function TabContent({}: Props) {
  const [expandedCategories, setExpandedCategories] = useState<number[]>([]);

  const toggleCategory = (index: number) => {
    setExpandedCategories((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      {/* Hareketler Content - Tab selector kaldırıldı */}
      <View
        style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 }}
      >
        <Text
          style={{
            color: "white",
            fontSize: 24,
            fontWeight: "bold",
            marginBottom: 8,
          }}
        >
          Hareket Kategorileri
        </Text>
        <Text style={{ color: "#9CA3AF", fontSize: 16 }}>
          {exerciseCategories.length} kategori •{" "}
          {exerciseCategories.reduce(
            (total, cat) => total + cat.exercises.length,
            0
          )}{" "}
          hareket
        </Text>
      </View>

      <View style={{ paddingHorizontal: 20, paddingBottom: 100 }}>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          {exerciseCategories.map((category, index) => {
            const isExpanded = expandedCategories.includes(index);
            const displayExercises = isExpanded
              ? category.exercises
              : category.exercises.slice(0, 3);

            return (
              <View
                key={index}
                style={{
                  width: "48%",
                  backgroundColor: "#2A2D3A",
                  borderRadius: 20,
                  padding: 20,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: isExpanded ? category.color + "40" : "#3A3D4A",
                }}
              >
                {/* Kategori Header */}
                <View style={{ alignItems: "center", marginBottom: 16 }}>
                  <View
                    style={{
                      width: 56,
                      height: 56,
                      backgroundColor: category.color + "20",
                      borderRadius: 16,
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 12,
                    }}
                  >
                    <Ionicons
                      name={category.icon as any}
                      size={28}
                      color={category.color}
                    />
                  </View>
                  <Text
                    style={{
                      color: "white",
                      fontSize: 16,
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                  >
                    {category.title}
                  </Text>
                  <Text
                    style={{ color: "#9CA3AF", fontSize: 12, marginTop: 4 }}
                  >
                    {category.exercises.length} hareket
                  </Text>
                </View>

                {/* Hareket Listesi */}
                <View>
                  {displayExercises.map((exercise, exerciseIndex) => (
                    <View
                      key={exerciseIndex}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        marginBottom:
                          exerciseIndex === displayExercises.length - 1 ? 0 : 6,
                      }}
                    >
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          backgroundColor: category.color,
                          borderRadius: 3,
                          marginRight: 8,
                        }}
                      />
                      <Text
                        style={{
                          color: "#D1D5DB",
                          fontSize: 13,
                          flex: 1,
                        }}
                      >
                        {exercise}
                      </Text>
                    </View>
                  ))}

                  {/* Daha Fazla Butonu */}
                  {category.exercises.length > 3 && (
                    <TouchableOpacity
                      style={{
                        marginTop: 12,
                        backgroundColor: category.color + "15",
                        borderRadius: 12,
                        padding: 8,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onPress={() => toggleCategory(index)}
                    >
                      <Text
                        style={{
                          color: category.color,
                          fontSize: 12,
                          fontWeight: "500",
                          marginRight: 4,
                        }}
                      >
                        {isExpanded
                          ? "Daha Az"
                          : `+${category.exercises.length - 3} hareket daha`}
                      </Text>
                      <Ionicons
                        name={isExpanded ? "chevron-up" : "chevron-down"}
                        size={12}
                        color={category.color}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
