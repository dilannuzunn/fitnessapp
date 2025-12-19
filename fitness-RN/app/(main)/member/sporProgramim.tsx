import React, { useEffect, useState } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useUserProgramsStore } from "@/store/userProgramsStore";
import hazirProgramService, {
  type EklenenProgram,
} from "@/services/member/hazirProgramService";

export default function SporProgramimScreen() {
  const { addedPrograms, removeProgram } = useUserProgramsStore();
  const [backendPrograms, setBackendPrograms] = useState<EklenenProgram[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEklenenProgramlar();
  }, []);

  const loadEklenenProgramlar = async () => {
    try {
      setLoading(true);
      const programlar = await hazirProgramService.getEklenenProgramlar();
      setBackendPrograms(programlar);
      console.log("Backend'den gelen programlar:", programlar);
    } catch (error) {
      console.error("Programlar yüklenemedi:", error);
      Alert.alert("Hata", "Programlar yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  console.log("Spor Programım sayfasında addedPrograms:", addedPrograms);

  const handleRemoveProgram = async (
    programId: number,
    programName: string
  ) => {
    Alert.alert(
      "Program Sil",
      `${programName} programını silmek istediğinize emin misiniz?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              const response = await hazirProgramService.programdanSil(
                programId
              );
              if (response.success) {
                Alert.alert("Başarılı", "Program başarıyla silindi.");
                loadEklenenProgramlar(); // Listeyi yenile
              }
            } catch (error: any) {
              console.error("Program silinirken hata:", error);
              Alert.alert(
                "Hata",
                error?.message || "Program silinirken bir hata oluştu."
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleCreateProgram = () => {
    Alert.alert(
      "Program Oluştur",
      "Kendi spor programınızı oluşturmak istiyor musunuz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Oluştur",
          onPress: () => {
            // TODO: Program oluşturma sayfasına yönlendir
            Alert.alert(
              "Bilgi",
              "Program oluşturma özelliği yakında eklenecek"
            );
          },
        },
      ]
    );
  };

  const allPrograms = [...backendPrograms, ...addedPrograms];

  if (loading) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader
          title="Spor Programım"
          showBackButton={true}
          showMenuButton={false}
        />
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-400 text-lg">Yükleniyor...</Text>
        </View>
        <RoleBasedBottomNav role="member" activeTab="program" />
      </View>
    );
  }

  if (allPrograms.length === 0) {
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
          <TouchableOpacity
            className="bg-[#21BBD5] px-8 py-4 rounded-xl"
            onPress={handleCreateProgram}
          >
            <Text className="text-white text-base font-semibold">
              Program Oluştur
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
        {/* Backend'den Gelen Programlar */}
        {backendPrograms.length > 0 && (
          <View className="px-6 mb-6">
            <Text className="text-white text-xl font-bold mb-4 mt-4">
              Hazır Programlarım
            </Text>
            {backendPrograms.map((program) => (
              <View
                key={program.ProgramId}
                className="bg-[#3A4857] rounded-2xl p-5 mb-4"
              >
                {/* Program Header */}
                <View className="flex-row justify-between items-start mb-3">
                  <View className="flex-1">
                    <Text className="text-white text-lg font-semibold mb-1">
                      {program.ProgramAdi}
                    </Text>
                    <Text className="text-gray-400 text-sm mb-2">
                      {program.Hareketler.length} hareket
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      handleRemoveProgram(program.ProgramId, program.ProgramAdi)
                    }
                    disabled={loading}
                    className="ml-3"
                  >
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color={loading ? "#9CA3AF" : "#EF4444"}
                    />
                  </TouchableOpacity>
                </View>

                {/* Program Content - Always Expanded */}
                <View className="border-t border-gray-600 pt-4 mt-4">
                  <Text className="text-white text-base font-semibold mb-4">
                    Hareket Listesi ({program.Hareketler.length} hareket)
                  </Text>

                  <View className="gap-3">
                    {program.Hareketler.map((hareket, index) => (
                      <View key={index} className="bg-[#2A2C38] rounded-xl p-4">
                        <View className="flex-row justify-between items-start mb-2">
                          <Text className="text-white text-base font-semibold flex-1">
                            {index + 1}. {hareket.HareketAdi}
                          </Text>
                          <View className="bg-[#21BBD5] px-3 py-1 rounded-full">
                            <Text className="text-white text-xs font-medium">
                              {hareket.Bolge}
                            </Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Local'den Gelen Özel Programlar */}
        {addedPrograms.length > 0 && (
          <View className="px-6 mb-6">
            <Text className="text-white text-xl font-bold mb-4">
              Özel Programlarım
            </Text>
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
                    onPress={() => {
                      Alert.alert(
                        "Program Sil",
                        `${program.name} programını silmek istediğinize emin misiniz?`,
                        [
                          { text: "İptal", style: "cancel" },
                          {
                            text: "Sil",
                            style: "destructive",
                            onPress: () => removeProgram(program.id),
                          },
                        ]
                      );
                    }}
                    className="ml-3"
                  >
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                {/* Program Content - Always Expanded */}
                <View className="border-t border-gray-600 pt-4 mt-4">
                  <Text className="text-white text-base font-semibold mb-4">
                    Hareket Listesi ({program.exercises.length} hareket)
                  </Text>

                  <View className="gap-3">
                    {program.exercises.map((exercise, index) => (
                      <View key={index} className="bg-[#2A2C38] rounded-xl p-4">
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
              </View>
            ))}
          </View>
        )}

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
