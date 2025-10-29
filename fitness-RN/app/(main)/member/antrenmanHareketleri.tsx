import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import ProgramCard from "@/components/ProgramCard";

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

export default function AntrenmanHareketleriScreen() {
  const [expandedProgram, setExpandedProgram] = useState<string | null>(null);

  const programs: Program[] = [
    {
      id: "1",
      name: "Full Body (Başlangıç)",
      description: "Jumping Jack, Squat, Push Up, Plank...",
      exercises: [
        {
          name: "Jumping Jack",
          sets: 3,
          reps: "20",
          description: "Ayakları birleştir, kolları yukarı kaldır",
        },
        {
          name: "Squat",
          sets: 3,
          reps: "15",
          description: "Dizleri 90 derece bükerek çömel",
        },
        {
          name: "Push Up",
          sets: 3,
          reps: "10",
          description: "Göğüs ve kolları çalıştıran egzersiz",
        },
        {
          name: "Plank",
          sets: 3,
          reps: "30 sn",
          description: "Karın kaslarını güçlendiren statik hareket",
        },
      ],
    },
    {
      id: "2",
      name: "Upper Body Split",
      description: "Pull Up, Push Up, Shoulder Press, Row...",
      exercises: [
        {
          name: "Pull Up",
          sets: 3,
          reps: "8",
          description: "Sırt ve kol kaslarını çalıştıran hareket",
        },
        {
          name: "Push Up",
          sets: 4,
          reps: "12",
          description: "Göğüs ve triceps için",
        },
        {
          name: "Shoulder Press",
          sets: 3,
          reps: "15",
          description: "Omuz kasları için press hareketi",
        },
        {
          name: "Row",
          sets: 3,
          reps: "12",
          description: "Sırt kasları için çekme hareketi",
        },
      ],
    },
    {
      id: "3",
      name: "ABS Core",
      description: "Crunch, Leg Raise, Plank, Mountain Climber...",
      exercises: [
        {
          name: "Crunch",
          sets: 4,
          reps: "20",
          description: "Karın kasları için temel hareket",
        },
        {
          name: "Leg Raise",
          sets: 3,
          reps: "15",
          description: "Alt karın kasları için bacak kaldırma",
        },
        {
          name: "Plank",
          sets: 3,
          reps: "45 sn",
          description: "Core stabilizasyonu için",
        },
        {
          name: "Mountain Climber",
          sets: 3,
          reps: "30",
          description: "Dinamik karın egzersizi",
        },
      ],
    },
  ];

  const toggleProgramExpansion = (programId: string) => {
    setExpandedProgram(expandedProgram === programId ? null : programId);
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Antrenman Hareketleri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header Description */}
        <View className="px-6 py-4">
          <Text className="text-gray-400 text-sm leading-6 text-center">
            Spor programınız için alt menüden bir spor programı seçebilir veya
            antrenörünüzden size bir program tanımlamasını isteyebilirsiniz.
          </Text>
        </View>

        {/* Hazır Programlar Section */}
        <View className="px-6 mb-6">
          <Text className="text-white text-xl font-bold mb-4">
            Hazır Programlar
          </Text>

          <View>
            {programs.map((program) => (
              <ProgramCard
                key={program.id}
                program={program}
                isExpanded={expandedProgram === program.id}
                onToggleExpanded={() => toggleProgramExpansion(program.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="movements" />
    </View>
  );
}
