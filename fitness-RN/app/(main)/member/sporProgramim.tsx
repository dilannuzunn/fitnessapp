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
  const { loadPrograms } = useUserProgramsStore();
  const [backendPrograms, setBackendPrograms] = useState<EklenenProgram[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedPrograms, setExpandedPrograms] = useState<{
    [key: number]: boolean;
  }>({});

  useEffect(() => {
    // Lokal programları yükle (optional - backward compat)
    loadPrograms();
    // Backend programlarını yükle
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

  console.log("Spor Programım sayfasında backendPrograms:", backendPrograms);

  const handleRemoveProgram = async (
    programId: number,
    programName: string,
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
              const response =
                await hazirProgramService.programdanSil(programId);
              if (response.success) {
                Alert.alert("Başarılı", "Program başarıyla silindi.");
                loadEklenenProgramlar(); // Listeyi yenile
              }
            } catch (error: any) {
              console.error("Program silinirken hata:", error);
              Alert.alert(
                "Hata",
                error?.message || "Program silinirken bir hata oluştu.",
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const allPrograms = backendPrograms;

  const toggleProgramExpand = (programId: number) => {
    setExpandedPrograms((prev) => ({
      ...prev,
      [programId]: !prev[programId],
    }));
  };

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
            Alt menüdeki programlar sayfasından, size uygun bir hazır program
            seçebilir veya kendi programınızı oluşturabilirsiniz.
          </Text>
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
        {/* Backend'den Gelen Tüm Programlar (Hazır + Özel) */}
        {backendPrograms.length > 0 && (
          <View className="px-6 mb-6">
            <View className="flex-row items-center mb-6 mt-4">
              <Ionicons name="sparkles" size={24} color="#21BBD5" />
              <Text className="text-white text-2xl font-bold ml-2">
                Spor Programlarım
              </Text>
            </View>

            {backendPrograms.map((program) => {
              return (
                <View
                  key={program.ProgramId}
                  className="mb-5 bg-gradient-to-br from-[#3A4857] to-[#2A3C4A] rounded-3xl border border-[#4A5A6A] overflow-hidden relative "
                >
                  {/* Trash İkonu - Sağ Üst Köşe */}
                  <TouchableOpacity
                    onPress={() =>
                      handleRemoveProgram(program.ProgramId, program.ProgramAdi)
                    }
                    disabled={loading}
                    className="absolute top-3 right-3 z-20"
                  >
                    <Ionicons
                      name="trash"
                      size={18}
                      color={loading ? "#9CA3AF" : "#EF4444"}
                    />
                  </TouchableOpacity>

                  {/* Chevron İkonu - Sağ Alt Köşe */}
                  <TouchableOpacity
                    onPress={() => toggleProgramExpand(program.ProgramId)}
                    className="absolute bottom-3 right-3 z-10 bg-[#21BBD5]/20 rounded-full p-2"
                  >
                    <Ionicons
                      name={
                        expandedPrograms[program.ProgramId]
                          ? "chevron-up"
                          : "chevron-down"
                      }
                      size={16}
                      color="#21BBD5"
                    />
                  </TouchableOpacity>
                  {/* Program Header */}
                  <TouchableOpacity
                    onPress={() => toggleProgramExpand(program.ProgramId)}
                    className="p-5 flex-row justify-between items-center bg-gradient-to-r from-[#3A4857] to-[#2A3C4A]"
                  >
                    <View className="flex-1 pr-12">
                      <View className="flex-row items-center mb-2">
                        <View className="bg-[#21BBD5]/20 rounded-full p-2 mr-3">
                          <Ionicons name="fitness" size={18} color="#21BBD5" />
                        </View>
                        <Text className="text-white text-xl font-bold flex-1">
                          {program.ProgramAdi}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-2 ml-11">
                        <Ionicons name="flash" size={14} color="#FFE66D" />
                        <Text className="text-gray-300 text-xs">
                          {program.Hareketler.length} Hareket
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Haraketler - Expandable */}
                  {expandedPrograms[program.ProgramId] && (
                    <View className="px-6 pt-4 pb-10 border-t border-[#4A5A6A]">
                      <View className="gap-2 mb-4">
                        {program.Hareketler.map((hareket, index) => {
                          const bolgeColor = "#21BBD5"; // Sabit mavi renk

                          return (
                            <View
                              key={index}
                              className="bg-[#1F2937] rounded-2xl p-4 border border-[#374151] overflow-hidden"
                            >
                              {/* Colored Left Border */}
                              <View
                                className="absolute left-0 top-0 bottom-0 w-1"
                                style={{ backgroundColor: bolgeColor }}
                              />

                              <View className="flex-row items-center pl-2">
                                {/* Index Badge */}
                                <View
                                  className="w-7 h-7 rounded-full justify-center items-center mr-3 font-bold"
                                  style={{ backgroundColor: `${bolgeColor}25` }}
                                >
                                  <Text
                                    className="font-bold text-sm"
                                    style={{ color: bolgeColor }}
                                  >
                                    {index + 1}
                                  </Text>
                                </View>

                                {/* Hareket Info */}
                                <View className="flex-1">
                                  <Text className="text-white text-base font-semibold">
                                    {hareket.HareketAdi}
                                  </Text>
                                </View>

                                {/* Bölge Badge */}
                                {hareket.Bolge && (
                                  <View
                                    className="px-3 py-1.5 rounded-full ml-2"
                                    style={{
                                      backgroundColor: `${bolgeColor}20`,
                                    }}
                                  >
                                    <Text
                                      className="text-xs font-bold"
                                      style={{ color: bolgeColor }}
                                    >
                                      {hareket.Bolge}
                                    </Text>
                                  </View>
                                )}
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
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
