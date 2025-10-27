import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useUserPrograms } from "@/context/UserProgramsContext";

export default function SporProgramimScreen() {
  const { addedPrograms, removeProgram } = useUserPrograms();
  const [expandedProgram, setExpandedProgram] = useState<string | null>(null);

  const toggleProgramExpansion = (programId: string) => {
    setExpandedProgram(expandedProgram === programId ? null : programId);
  };

  const handleRemoveProgram = (programId: string) => {
    removeProgram(programId);
    // Eğer silinen program açıksa, kapat
    if (expandedProgram === programId) {
      setExpandedProgram(null);
    }
  };

  if (addedPrograms.length === 0) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader
          title="Spor Programım"
          showBackButton={true}
          showMenuButton={false}
        />

        <View className="flex-1 justify-center items-center px-6">
          <Ionicons name="fitness-outline" size={80} color="#6B7280" />
          <Text className="text-white text-xl font-bold mt-6 mb-4 text-center">
            Henüz Program Eklemediniz
          </Text>
          <Text className="text-gray-400 text-center text-base leading-6 mb-8">
            Antrenman hareketleri sayfasından size uygun programları seçip
            ekleyebilirsiniz.
          </Text>
          <TouchableOpacity className="bg-[#21BBD5] px-8 py-4 rounded-xl">
            <Text className="text-white text-base font-semibold">
              Program Ekle
            </Text>
          </TouchableOpacity>
        </View>

        <RoleBasedBottomNav role="member" activeTab="program" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Spor Programım"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Programlarım */}
        <View className="px-6 mb-6">
          <View>
            {addedPrograms.map((program) => (
              <View
                key={program.id}
                className="bg-[#3A4857] rounded-2xl p-5 mb-4"
              >
                {/* Program Header */}
                <View className="flex-row justify-between items-start mb-3">
                  <View className="flex-1">
                    <Text className="text-white text-lg font-semibold mb-1">
                      {program.name}
                    </Text>
                    <Text className="text-gray-400 text-sm mb-2">
                      {program.description}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemoveProgram(program.id)}
                    className="ml-3"
                  >
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                {/* Action Buttons */}
                <View className="flex-row gap-3 ">
                  <TouchableOpacity
                    className="bg-gray-600 py-3 px-4 rounded-full flex-row items-center"
                    onPress={() => toggleProgramExpansion(program.id)}
                  >
                    <Text className="text-white text-sm font-medium mr-2">
                      Detaylar
                    </Text>
                    <Ionicons
                      name={
                        expandedProgram === program.id
                          ? "chevron-up"
                          : "chevron-down"
                      }
                      size={16}
                      color="white"
                    />
                  </TouchableOpacity>
                </View>

                {/* Expandable Content */}
                {expandedProgram === program.id && (
                  <View className="border-t border-gray-600 pt-4">
                    <Text className="text-white text-base font-semibold mb-4">
                      Hareket Listesi ({program.exercises.length} hareket)
                    </Text>

                    <View className="gap-3">
                      {program.exercises.map((exercise, index) => (
                        <View
                          key={index}
                          className="bg-[#2A2C38] rounded-xl p-4"
                        >
                          <View className="flex-row justify-between items-start mb-2">
                            <Text className="text-white text-base font-semibold flex-1">
                              {index + 1}. {exercise.name}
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
            ))}
          </View>
        </View>

        {/* Alt Bilgi */}
        <View className="px-6 pb-6">
          <View className="bg-[#1F2937] rounded-xl p-4">
            <View className="flex-row items-center">
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#21BBD5"
              />
              <Text className="text-gray-400 text-sm ml-3 flex-1">
                Programlarınızı düzenli olarak takip edin ve hedeflerinize
                ulaşın!
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="program" />
    </View>
  );
}
