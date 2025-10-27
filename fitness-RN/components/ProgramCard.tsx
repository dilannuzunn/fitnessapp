import React from "react";
import { View, TouchableOpacity, Animated } from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { useUserPrograms } from "@/context/UserProgramsContext";

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  description: string;
}

interface Program {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
}

interface ProgramCardProps {
  program: Program;
  isExpanded: boolean;
  onToggleExpanded: () => void;
}

export default function ProgramCard({
  program,
  isExpanded,
  onToggleExpanded,
}: ProgramCardProps) {
  const { addProgram, isProgramAdded } = useUserPrograms();
  const isAdded = isProgramAdded(program.id);

  const handleAddProgram = () => {
    if (!isAdded) {
      addProgram(program);
    }
  };
  return (
    <View className="bg-[#3A4857] rounded-2xl p-5 mb-4">
      {/* Program Header */}
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="text-white text-lg font-semibold mb-2">
            {program.name}
          </Text>
          <Text className="text-gray-400 text-sm mb-4">
            {program.description}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="flex-row gap-3 mb-4">
        <TouchableOpacity
          className={`py-3 px-6 rounded-full ${
            isAdded ? "bg-green-600" : "bg-[#21BBD5]"
          }`}
          onPress={handleAddProgram}
          disabled={isAdded}
        >
          <View className="flex-row items-center">
            {isAdded && (
              <Ionicons
                name="checkmark"
                size={16}
                color="white"
                className="mr-2"
              />
            )}
            <Text className="text-white text-sm font-medium">
              {isAdded ? "Eklendi" : "Programa Ekle"}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-gray-600 py-3 px-4 rounded-full flex-row items-center"
          onPress={onToggleExpanded}
        >
          <Text className="text-white text-sm font-medium mr-2">İncele</Text>
          <Ionicons
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={16}
            color="white"
          />
        </TouchableOpacity>
      </View>

      {/* Expandable Content */}
      {isExpanded && (
        <View className="border-t border-gray-600 pt-4">
          <Text className="text-white text-base font-semibold mb-4">
            Program Detayları
          </Text>

          <View className="gap-3">
            {program.exercises.map((exercise, index) => (
              <View key={index} className="bg-[#2A2C38] rounded-xl p-4">
                <View className="flex-row justify-between items-start mb-2">
                  <Text className="text-white text-base font-semibold flex-1">
                    {exercise.name}
                  </Text>
                  <View className="bg-[#21BBD5] px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-medium">
                      {exercise.sets} Set × {exercise.reps}
                    </Text>
                  </View>
                </View>
                <Text className="text-gray-400 text-sm">
                  {exercise.description}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
