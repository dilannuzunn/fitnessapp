// app/(main)/trainer/antrenman-takibi.tsx
import React, { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import CreateProgramModal from "@/components/CreateProgramModal";
import { Ionicons } from "@expo/vector-icons";
import { useProgramStore } from "@/store/programStore";
import { apiClient } from "../../../services/apiClient";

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

export default function AntrenmanTakibiScreen() {
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [hazirProgramlar, setHazirProgramlar] = useState<any[]>([]);
  const [backendHareketler, setBackendHareketler] = useState<BackendHareket[]>(
    [],
  );
  const [exerciseCategories, setExerciseCategories] = useState<
    ExerciseCategory[]
  >([]);
  const [totalExercises, setTotalExercises] = useState(0);

  // Backend'den hareketleri çek
  const fetchHareketler = async () => {
    try {
      const data: BackendHareket[] =
        await apiClient.get<BackendHareket[]>("/uye/Hareket");
      console.log("✅ Hareketler yüklendi:", data);
      setBackendHareketler(data);
      setTotalExercises(data.length);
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
    setExerciseCategories(categories);
  };

  // Backend'den hazır programları çek
  const fetchHazirProgramlar = async () => {
    try {
      const data = await apiClient.get<any[]>("/antrenor/HazirProgram");
      console.log("✅ Hazır programlar yüklendi:", data);
      setHazirProgramlar(data);
      const toplam = data.reduce(
        (sum: number, program: any) => sum + (program.HareketSayisi || 0),
        0,
      );
      setTotalExercises(toplam || 36);
    } catch (error) {
      console.error("❌ Hazır programlar API hatası:", error);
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

  useEffect(() => {
    fetchHareketler(); // Hareketleri çek
    fetchHazirProgramlar(); // Hazır programları çek
  }, []);

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Antrenman Takibi"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 py-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Program Oluştur */}
        <TouchableOpacity
          className="bg-[#3A4857] rounded-xl p-5 mb-6"
          onPress={() => setIsCreateModalVisible(true)}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-white text-lg font-bold mb-1">
                Yeni Program Oluştur
              </Text>
              <Text className="text-gray-400 text-sm">
                Hareketlerden seçerek özel program oluşturun
              </Text>
            </View>
            <View className="bg-[#21BBD5] w-12 h-12 rounded-full items-center justify-center">
              <Ionicons name="add" size={24} color="white" />
            </View>
          </View>
        </TouchableOpacity>

        {/* İstatistikler */}
        <View className="bg-[#3A4857] rounded-xl p-5 mb-6">
          <Text className="text-white text-lg font-bold mb-3">
            Mevcut Hareketler
          </Text>
          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center">
              <Ionicons name="fitness" size={16} color="#21BBD5" />
              <Text className="text-[#21BBD5] text-sm ml-1">
                {totalExercises} Toplam Hareket
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="layers" size={16} color="#21BBD5" />
              <Text className="text-[#21BBD5] text-sm ml-1">
                {exerciseCategories.length} Kategori
              </Text>
            </View>
          </View>
        </View>

        {/* Hareket Kategorileri */}
        <View className="gap-4 mb-6">
          {exerciseCategories.map((category, index) => (
            <View key={index} className="bg-[#3A4857] rounded-xl p-5">
              <View className="flex-row justify-between items-start mb-3">
                <View className="flex-1">
                  <Text className="text-white text-lg font-bold mb-1">
                    {category.title}
                  </Text>
                  <View className="flex-row items-center">
                    <Ionicons name="fitness" size={16} color="#21BBD5" />
                    <Text className="text-[#21BBD5] text-sm ml-1">
                      {category.exercises.length} hareket mevcut
                    </Text>
                  </View>
                </View>
              </View>

              <View>
                <Text className="text-gray-300 text-sm font-semibold mb-2">
                  Örnek Hareketler:
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {category.exercises
                    .slice(0, 3)
                    .map((hareket, hareketIndex) => (
                      <View
                        key={hareketIndex}
                        className="bg-[#2A2C38] px-3 py-2 rounded flex-row items-center gap-2"
                      >
                        <Text className="text-white text-sm">
                          {hareket.HareketAdi}
                        </Text>
                        <Text className="text-[#21BBD5] text-xs px-2 py-1 rounded bg-[#21BBD5]/20">
                          {hareket.ZorlukSeviyesi}
                        </Text>
                      </View>
                    ))}
                  {category.exercises.length > 3 && (
                    <Text className="text-[#21BBD5] text-xs bg-[#21BBD5]/20 px-2 py-1 rounded">
                      +{category.exercises.length - 3} daha
                    </Text>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Nasıl Kullanılır */}
        <View className="bg-[#3A4857] rounded-xl p-4 mb-6">
          <Text className="text-white text-base font-bold mb-2">
            Nasıl Kullanılır?
          </Text>
          <View className="gap-1">
            <Text className="text-gray-300 text-sm">
              • "Yeni Program Oluştur" butonuna tıklayın
            </Text>
            <Text className="text-gray-300 text-sm">
              • Program adı girin ve hareketleri seçin
            </Text>
            <Text className="text-gray-300 text-sm">
              • Kaydet butonuna tıklayarak programınızı oluşturun
            </Text>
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
