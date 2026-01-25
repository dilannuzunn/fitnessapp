// app/(main)/trainer/hazir-programlar.tsx
import React, { useState, useEffect, useCallback } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import CreateProgramModal from "@/components/CreateProgramModal";
import { Ionicons } from "@expo/vector-icons";
import { useProgramStore, Exercise, Program } from "@/store/programStore";
import { router, useFocusEffect } from "expo-router";
import { apiClient } from "../../../services/apiClient";

const exerciseCategories = [
  { title: "Full Body", color: "#4F93FF" },
  { title: "Göğüs", color: "#21BBD5" },
  { title: "Kollar", color: "#4F93FF" },
  { title: "Bacaklar", color: "#21BBD5" },
  { title: "Sırt", color: "#4F93FF" },
  { title: "Karın", color: "#21BBD5" },
];

// Backend'den gelen hareket verisi için interface
interface BackendHareket {
  HareketId: number;
  HareketAdi: string;
  ZorlukSeviyesi: string;
  HareketMedia?: string;
  KategoriAdlari: string[];
}

// Frontend için kategori interface
interface ExerciseCategory {
  title: string;
  exercises: BackendHareket[];
  color: string;
  icon: string;
}

export default function HazirProgramlarScreen() {
  const { templatePrograms, deleteTemplate } = useProgramStore();
  const [expandedPrograms, setExpandedPrograms] = useState<string[]>([]);
  const [backendPrograms, setBackendPrograms] = useState<any[]>([]);
  const [programDetails, setProgramDetails] = useState<{ [key: number]: any }>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [backendHareketler, setBackendHareketler] = useState<BackendHareket[]>(
    [],
  );
  const [exerciseCategoriesData, setExerciseCategoriesData] = useState<
    ExerciseCategory[]
  >([]);

  // Backend'den hareketleri çek
  const fetchHareketler = async () => {
    try {
      const data: BackendHareket[] =
        await apiClient.get<BackendHareket[]>("/uye/Hareket");
      console.log("✅ Hareketler yüklendi:", data);
      setBackendHareketler(data);
      groupHareketlerByCategory(data);
    } catch (error) {
      console.error("❌ Hareketler API hatası:", error);
    }
  };

  // Hareketleri kategoriye göre grupla
  const groupHareketlerByCategory = (hareketler: BackendHareket[]) => {
    const categoryMap: { [key: string]: BackendHareket[] } = {};
    hareketler.forEach((hareket) => {
      hareket.KategoriAdlari.forEach((kategori) => {
        if (!categoryMap[kategori]) {
          categoryMap[kategori] = [];
        }
        categoryMap[kategori].push(hareket);
      });
    });
    const categoryColors = [
      "#4F93FF",
      "#21BBD5",
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
    ];
    const categoryIcons = [
      "body-outline",
      "fitness-outline",
      "barbell-outline",
      "walk-outline",
      "shield-outline",
      "ellipse-outline",
    ];
    const categories: ExerciseCategory[] = Object.keys(categoryMap).map(
      (categoryName, index) => ({
        title: categoryName,
        exercises: categoryMap[categoryName],
        color: categoryColors[index % categoryColors.length],
        icon: categoryIcons[index % categoryIcons.length],
      }),
    );
    setExerciseCategoriesData(categories);
  };

  // Backend'den hazır programları çek
  const fetchHazirProgramlar = async () => {
    try {
      setLoading(true);
      const data = await apiClient.get<any[]>("/antrenor/HazirProgram");
      console.log("✅ Backend hazır programlar yüklendi:", data);
      setBackendPrograms(data);
    } catch (error) {
      console.error("❌ Backend hazır programlar API hatası:", error);
    } finally {
      setLoading(false);
    }
  };

  // Program oluşturma fonksiyonu - SUCCESS/FAILURE döndürür
  const handleCreateProgram = async (programData: any): Promise<boolean> => {
    try {
      console.log("🔍 Modal'dan gelen data:", programData);
      console.log(
        "🔍 Backend hareketler:",
        backendHareketler.map((h) => h.HareketAdi),
      );

      // Seçilen hareket isimlerini ID'lere çevir
      const hareketIds: number[] = [];
      if (programData.selectedExercises) {
        for (const exerciseName of programData.selectedExercises) {
          const hareket = backendHareketler.find(
            (h) => h.HareketAdi === exerciseName,
          );
          if (hareket) {
            hareketIds.push(hareket.HareketId);
            console.log("✅", exerciseName, "->", hareket.HareketId);
          } else {
            console.warn("❌", exerciseName, "bulunamadı");
          }
        }
      }

      console.log("🔍 Gönderilecek hareket ID'leri:", hareketIds);

      if (hareketIds.length === 0) {
        Alert.alert("Hata", "Hareket ID'leri bulunamadı!");
        return false;
      }

      const requestBody = {
        ProgramAdi: programData.name,
        HareketIds: hareketIds,
      };

      console.log("🔍 Backend'e gönderilen:", requestBody);

      const result = await apiClient.post<any>(
        "/antrenor/HazirProgram",
        requestBody,
      );
      console.log("✅ Program oluşturuldu:", result);
      fetchHazirProgramlar();
      return true;
    } catch (error) {
      console.error("❌ Program oluşturma hatası:", error);
      Alert.alert("Hata", "Backend'e bağlanılamadı");
      return false;
    }
  };

  // Program detaylarını çek (hareketleriyle birlikte)
  const fetchProgramDetails = async (programId: number) => {
    try {
      const details = await apiClient.get<any>(
        `/antrenor/HazirProgram/${programId}`,
      );
      console.log("✅ Program detayları yüklendi:", details);
      setProgramDetails((prev) => ({
        ...prev,
        [programId]: details,
      }));
    } catch (error) {
      console.error("❌ Program detayları API hatası:", error);
    }
  };

  // Program silme fonksiyonu
  const handleDeleteBackendProgram = async (programId: number) => {
    try {
      await apiClient.delete<any>(`/antrenor/HazirProgram/${programId}`);
      console.log("✅ Program silindi:", programId);
      fetchHazirProgramlar();
      Alert.alert("Başarılı", "Program başarıyla silindi!");
    } catch (error) {
      console.error("❌ Program silme hatası:", error);
      Alert.alert("Hata", "Program silinirken hata oluştu!");
    }
  };

  // Sayfa her focus olduğunda verileri yenile
  useFocusEffect(
    useCallback(() => {
      fetchHazirProgramlar();
      fetchHareketler();
    }, []),
  );

  useEffect(() => {
    fetchHazirProgramlar();
    fetchHareketler();
  }, []);

  const toggleProgram = (programId: string) => {
    setExpandedPrograms((prev) => {
      const isExpanding = !prev.includes(programId);

      // Eğer backend programı açılıyorsa ve henüz detayları yüklenmemişse, detayları çek
      if (
        isExpanding &&
        !isNaN(Number(programId)) &&
        !programDetails[Number(programId)]
      ) {
        fetchProgramDetails(Number(programId));
      }

      return isExpanding
        ? [...prev, programId]
        : prev.filter((id) => id !== programId);
    });
  };

  const getCategoryColor = (category: string) => {
    const categoryObj = exerciseCategories.find(
      (cat) => cat.title === category,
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
    return exercises.reduce(
      (acc, exercise) => {
        if (!acc[exercise.category]) {
          acc[exercise.category] = [];
        }
        acc[exercise.category].push(exercise);
        return acc;
      },
      {} as { [key: string]: Exercise[] },
    );
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Hazır Programlar"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Header Stats */}
      <View className="px-5 pt-5 pb-2.5">
        <View className="bg-[#3A4857] rounded-2xl p-5 flex-row justify-between items-center">
          <View>
            <Text className="text-white text-2xl font-bold">
              {backendPrograms.length}
            </Text>
            <Text className="text-gray-400 text-sm">Hazır Program</Text>
          </View>

          <TouchableOpacity
            className="bg-[#21BBD5] rounded-xl px-4 py-2 flex-row items-center"
            onPress={() => setIsCreateModalVisible(true)}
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
          {/* Backend'den Gelen Programlar */}
          {backendPrograms.length > 0 && (
            <View className="mb-6">
              {backendPrograms.map((program: any) => {
                const isExpanded = expandedPrograms.includes(
                  program.ProgramId.toString(),
                );

                return (
                  <View key={program.ProgramId} className="mb-4">
                    <TouchableOpacity
                      className={`bg-[#3A4857] rounded-2xl p-5 border ${
                        isExpanded ? "border-[#21BBD5]/40" : "border-[#4A5568]"
                      }`}
                      onPress={() =>
                        toggleProgram(program.ProgramId.toString())
                      }
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <Text className="text-white text-lg font-semibold mb-1">
                            {program.ProgramAdi}
                          </Text>
                          <Text className="text-gray-400 text-xs">
                            {program.HareketSayisi || 0} hareket •
                            {new Date(
                              program.OlusturulmaTarihi,
                            ).toLocaleDateString("tr-TR")}
                          </Text>
                        </View>

                        <View className="flex-row items-center">
                          <TouchableOpacity
                            className="mr-3"
                            onPress={(e) => {
                              e.stopPropagation();
                              Alert.alert(
                                "Program Sil",
                                "Bu programı silmek istediğinizden emin misiniz?",
                                [
                                  { text: "İptal", style: "cancel" },
                                  {
                                    text: "Sil",
                                    style: "destructive",
                                    onPress: () =>
                                      handleDeleteBackendProgram(
                                        program.ProgramId,
                                      ),
                                  },
                                ],
                              );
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
                            color="#21BBD5"
                          />
                        </View>
                      </View>
                    </TouchableOpacity>

                    {/* Program Detayları - Backend detayını göster */}
                    {isExpanded && (
                      <View className="bg-[#2A2C38] rounded-xl mt-2 p-4 border border-[#21BBD5]/20">
                        <View className="flex-row items-center mb-3">
                          <View className="w-8 h-8 rounded-lg items-center justify-center mr-2 bg-[#21BBD5]/20">
                            <Ionicons
                              name="fitness-outline"
                              size={16}
                              color="#21BBD5"
                            />
                          </View>
                          <Text className="text-[#21BBD5] text-base font-semibold mr-2">
                            Program Hareketleri
                          </Text>
                        </View>

                        {programDetails[program.ProgramId] ? (
                          <View>
                            {programDetails[program.ProgramId].Hareketler
                              ?.length > 0 ? (
                              programDetails[program.ProgramId].Hareketler.map(
                                (hareket: any, index: number) => (
                                  <View
                                    key={index}
                                    className="flex-row items-center mb-2 bg-[#2A2C38] rounded p-3"
                                  >
                                    <View className="w-6 h-6 rounded-full bg-[#21BBD5]/20 items-center justify-center mr-3">
                                      <Text className="text-[#21BBD5] text-xs font-bold">
                                        {index + 1}
                                      </Text>
                                    </View>
                                    <Text className="text-white font-medium flex-1">
                                      {hareket.HareketAdi ||
                                        hareket.hareket_adi ||
                                        hareket.name ||
                                        "Hareket adı bulunamadı"}
                                    </Text>
                                  </View>
                                ),
                              )
                            ) : (
                              <View className="items-center py-4">
                                <Text className="text-gray-400 text-sm">
                                  Bu programa henüz hareket eklenmemiş
                                </Text>
                              </View>
                            )}

                            <View className="mt-3 pt-3 border-t border-[#4A5568]">
                              <Text className="text-gray-400 text-sm">
                                Toplam{" "}
                                {programDetails[program.ProgramId].Hareketler
                                  ?.length || 0}{" "}
                                hareket
                                {"\n"}
                                Oluşturulma:{" "}
                                {new Date(
                                  program.OlusturulmaTarihi,
                                ).toLocaleDateString("tr-TR")}
                              </Text>
                            </View>
                          </View>
                        ) : (
                          <View className="items-center py-4">
                            <Text className="text-gray-400 text-sm">
                              Hareket detayları yükleniyor...
                            </Text>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          {/* Local Hazır Programlar Başlığı */}
          {templatePrograms.length > 0 && (
            <Text className="text-white text-lg font-semibold mb-4">
              Local Hazır Programlar
            </Text>
          )}

          {/* Local Template Programs */}
          {templatePrograms.map((program: Program) => {
            const isExpanded = expandedPrograms.includes(program.id);
            const exercisesByCategory = groupExercisesByCategory(
              program.exercises,
            );

            return (
              <View key={program.id} className="mb-4">
                <TouchableOpacity
                  className={`bg-[#3A4857] rounded-2xl p-5 border ${
                    isExpanded ? "border-[#21BBD5]/40" : "border-[#4A5568]"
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
                          Alert.alert(
                            "Program Sil",
                            "Bu programı silmek istediğinizden emin misiniz?",
                            [
                              { text: "İptal", style: "cancel" },
                              {
                                text: "Sil",
                                style: "destructive",
                                onPress: () => deleteTemplate(program.id),
                              },
                            ],
                          );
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
                        color="#21BBD5"
                      />
                    </View>
                  </View>
                </TouchableOpacity>

                {/* Program Detayları */}
                {isExpanded && (
                  <View className="bg-[#2A2C38] rounded-xl mt-2 p-4 border border-[#21BBD5]/20">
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
                      ),
                    )}
                  </View>
                )}
              </View>
            );
          })}

          {/* Hiç program yoksa mesaj göster */}
          {templatePrograms.length === 0 && backendPrograms.length === 0 && (
            <View className="bg-[#3A4857] rounded-2xl p-10 items-center border border-[#21BBD5]/30 border-dashed mt-10">
              <Ionicons name="fitness-outline" size={48} color="#21BBD5" />
              <Text className="text-gray-400 text-lg font-semibold mt-4 text-center">
                Henüz hazır program yok
              </Text>
              <Text className="text-gray-500 text-sm mt-2 text-center">
                Antrenman takibi sayfasından yeni program oluşturun
              </Text>
              <TouchableOpacity
                className="bg-[#21BBD5] rounded-xl px-5 py-3 mt-4"
                onPress={() => router.push("/(main)/trainer/antrenman-takibi")}
              >
                <Text className="text-white text-sm font-semibold">
                  Program Oluştur
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Nasıl Kullanılır Kılavuzu */}
          <View className="bg-[#3A4857] rounded-xl p-4 mb-6">
            <View className="flex-row items-center mb-3">
              <Ionicons name="help-circle-outline" size={20} color="#21BBD5" />
              <Text className="text-white text-base font-bold ml-2">
                Nasıl Kullanılır?
              </Text>
            </View>
            <View className="gap-2">
              <View className="flex-row items-start">
                <View className="w-6 h-6 rounded-full bg-[#21BBD5]/20 items-center justify-center mr-3 mt-0.5">
                  <Text className="text-[#21BBD5] text-xs font-bold">1</Text>
                </View>
                <Text className="text-gray-300 text-sm flex-1">
                  Program kartlarına tıklayarak detaylarını görüntüleyin
                </Text>
              </View>
              <View className="flex-row items-start">
                <View className="w-6 h-6 rounded-full bg-[#21BBD5]/20 items-center justify-center mr-3 mt-0.5">
                  <Text className="text-[#21BBD5] text-xs font-bold">2</Text>
                </View>
                <Text className="text-gray-300 text-sm flex-1">
                  Çöp kutusu ikonuna tıklayarak istemediğiniz programları silin
                </Text>
              </View>
              <View className="flex-row items-start">
                <View className="w-6 h-6 rounded-full bg-[#21BBD5]/20 items-center justify-center mr-3 mt-0.5">
                  <Text className="text-[#21BBD5] text-xs font-bold">3</Text>
                </View>
                <Text className="text-gray-300 text-sm flex-1">
                  "Yeni Program" butonu ile yeni program oluşturun
                </Text>
              </View>
              <View className="flex-row items-start">
                <View className="w-6 h-6 rounded-full bg-[#21BBD5]/20 items-center justify-center mr-3 mt-0.5">
                  <Text className="text-[#21BBD5] text-xs font-bold">4</Text>
                </View>
                <Text className="text-gray-300 text-sm flex-1">
                  Oluşturulan programlar otomatik olarak bu sayfada
                  görüntülenecektir
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Modal */}
      <CreateProgramModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
        onAddProgram={async (programData) => {
          const backendSuccess = await handleCreateProgram(programData);
          if (backendSuccess) {
            Alert.alert("Başarılı", "Program başarıyla oluşturuldu!");
          }
          setIsCreateModalVisible(false);
        }}
      />

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
