// app/(main)/trainer/antrenman-takibi.tsx
import React, { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import CreateProgramModal from "@/components/CreateProgramModal";
import { Ionicons } from "@expo/vector-icons";
import { useProgramStore } from "@/store/programStore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://10.0.2.2:5000";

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
  const [hazirProgramlar, setHazirProgramlar] = useState([]);
  const [backendHareketler, setBackendHareketler] = useState<BackendHareket[]>(
    []
  );
  const [exerciseCategories, setExerciseCategories] = useState<
    ExerciseCategory[]
  >([]);
  const [totalExercises, setTotalExercises] = useState(0);

  // Backend'den hareketleri çek
  const fetchHareketler = async () => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        console.warn("Token bulunamadı");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/uye/Hareket`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data: BackendHareket[] = await response.json();
        console.log("✅ Hareketler yüklendi:", data);
        console.log(
          "🔍 Backend hareket isimleri:",
          data.map((h) => h.HareketAdi)
        );
        setBackendHareketler(data);
        setTotalExercises(data.length);

        // Hareketleri kategorilere göre grupla
        groupHareketlerByCategory(data);
      } else {
        console.error("❌ Hareketler yüklenemedi:", response.status);
      }
    } catch (error) {
      console.error("❌ Hareketler API hatası:", error);
    }
  };

  // Hareketleri kategoriye göre grupla
  const groupHareketlerByCategory = (hareketler: BackendHareket[]) => {
    // Kategorileri topla
    const categoryMap: { [key: string]: BackendHareket[] } = {};

    hareketler.forEach((hareket) => {
      hareket.KategoriAdlari.forEach((kategori) => {
        if (!categoryMap[kategori]) {
          categoryMap[kategori] = [];
        }
        categoryMap[kategori].push(hareket);
      });
    });

    // Kategori renklerini ve ikonlarını belirle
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

    // ExerciseCategory formatında düzenle
    const categories: ExerciseCategory[] = Object.keys(categoryMap).map(
      (categoryName, index) => ({
        title: categoryName,
        exercises: categoryMap[categoryName],
        color: categoryColors[index % categoryColors.length],
        icon: categoryIcons[index % categoryIcons.length],
      })
    );

    setExerciseCategories(categories);
  };

  // Backend'den hazır programları çek
  const fetchHazirProgramlar = async () => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        console.warn("Token bulunamadı");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/antrenor/HazirProgram`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Hazır programlar yüklendi:", data);
        setHazirProgramlar(data);

        // Toplam hareket sayısını hesapla
        const toplam = data.reduce(
          (sum: number, program: any) => sum + (program.HareketSayisi || 0),
          0
        );
        setTotalExercises(toplam || 36);
      } else {
        console.error("❌ Hazır programlar yüklenemedi:", response.status);
      }
    } catch (error) {
      console.error("❌ Hazır programlar API hatası:", error);
    }
  };

  // Program oluşturma fonksiyonu - SUCCESS/FAILURE döndürür
  const handleCreateProgram = async (programData: any): Promise<boolean> => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        Alert.alert(
          "Hata",
          "Oturum açma bilgileri bulunamadı. Lütfen tekrar giriş yapın."
        );
        return false;
      }

      console.log("🔍 Modal'dan gelen data:", programData);
      console.log(
        "🔍 Backend hareketler:",
        backendHareketler.map((h) => h.HareketAdi)
      );

      // Seçilen hareket isimlerini ID'lere çevir
      const hareketIds: number[] = [];

      if (programData.selectedExercises) {
        for (const exerciseName of programData.selectedExercises) {
          const hareket = backendHareketler.find(
            (h) => h.HareketAdi === exerciseName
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

      const response = await fetch(
        `${API_BASE_URL}/api/antrenor/HazirProgram`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log("✅ Program oluşturuldu:", result);
        fetchHazirProgramlar();
        return true;
      } else {
        const errorText = await response.text();
        console.error("❌ Backend hatası:", response.status, errorText);
        Alert.alert("Hata", `Program oluşturulamadı: ${response.status}`);
        return false;
      }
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
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Program Oluştur Butonu - Enhanced */}
        <View className="mx-6 mt-6">
          <TouchableOpacity
            className="rounded-3xl p-6 shadow-lg"
            style={{
              backgroundColor: "#21BBD5",
              shadowColor: "#21BBD5",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 20,
              elevation: 8,
            }}
            onPress={() => setIsCreateModalVisible(true)}
            activeOpacity={0.9}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-white text-xl font-bold mb-2">
                  Program Oluştur
                </Text>
                <Text className="text-white/80 text-base">
                  Aşağıdaki hareketlerden seçerek özel program oluştur
                </Text>
                <View className="flex-row items-center mt-3">
                  <View className="w-2 h-2 bg-white/60 rounded-full mr-2" />
                  <Text className="text-white/70 text-sm">Hızlı ve kolay</Text>
                </View>
              </View>
              <View className="w-14 h-14 bg-white/20 rounded-2xl items-center justify-center">
                <Ionicons name="add-circle" size={28} color="white" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats Section */}
        <View className="mx-6 mt-6 mb-2">
          <View className="flex-row justify-between">
            <View className="bg-[#3A3D4A] rounded-2xl p-4 flex-1 mr-2 border border-[#4A5568]">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-[#4F93FF] text-2xl font-bold">
                  {totalExercises}
                </Text>
                <Ionicons name="fitness" size={20} color="#4F93FF" />
              </View>
              <Text className="text-gray-400 text-sm">Toplam Hareket</Text>
            </View>

            <View className="bg-[#3A3D4A] rounded-2xl p-4 flex-1 ml-2 border border-[#4A5568]">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-[#21BBD5] text-2xl font-bold">
                  {hazirProgramlar.length}
                </Text>
                <Ionicons name="grid" size={20} color="#21BBD5" />
              </View>
              <Text className="text-gray-400 text-sm">Hazır Program</Text>
            </View>
          </View>
        </View>

        {/* Hareketler Bölümü - Enhanced */}
        <View className="mx-6 mt-8">
          <View className="flex-row items-center justify-between mb-6">
            <View>
              <Text className="text-white text-2xl font-bold">
                Mevcut Hareketler
              </Text>
              <Text className="text-gray-400 text-base mt-1">
                Program oluştururken bu hareketlerden seçebilirsiniz
              </Text>
            </View>
            <View className="bg-[#3A3D4A] rounded-full p-2">
              <Ionicons name="options" size={20} color="#9ca3af" />
            </View>
          </View>

          {/* Kategoriler - Enhanced */}
          {exerciseCategories.map((category, index) => (
            <View key={index} className="mb-8">
              {/* Kategori Başlığı - Enhanced */}
              <View className="bg-[#3A3D4A] rounded-2xl p-4 mb-4 border border-[#4A5568]">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <View
                      className="w-12 h-12 rounded-xl items-center justify-center mr-4"
                      style={{ backgroundColor: category.color + "20" }}
                    >
                      <Ionicons
                        name={category.icon as any}
                        size={24}
                        color={category.color}
                      />
                    </View>
                    <View>
                      <Text
                        className="text-lg font-bold"
                        style={{ color: category.color }}
                      >
                        {category.title}
                      </Text>
                      <Text className="text-gray-400 text-sm">
                        {category.exercises.length} hareket mevcut
                      </Text>
                    </View>
                  </View>
                  <View className="bg-[#4A5568] rounded-full px-3 py-1">
                    <Text className="text-gray-300 text-xs font-medium">
                      {category.exercises.length}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Hareket Listesi - Enhanced Grid */}
              <View className="flex-row flex-wrap -mx-1">
                {category.exercises.map((hareket, hareketIndex) => (
                  <View
                    key={`${hareket.HareketId}-${hareketIndex}`}
                    className="w-1/2 px-1 mb-2"
                  >
                    <TouchableOpacity
                      className="bg-[#3A3D4A] rounded-2xl p-4 border border-[#4A5568]"
                      style={{
                        shadowColor: category.color,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.1,
                        shadowRadius: 8,
                        elevation: 3,
                      }}
                      activeOpacity={0.8}
                      onPress={() => setIsCreateModalVisible(true)}
                    >
                      {/* Header */}
                      <View className="flex-row items-center justify-between mb-3">
                        <View
                          className="w-8 h-8 rounded-lg items-center justify-center"
                          style={{ backgroundColor: category.color + "20" }}
                        >
                          <View
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                        </View>
                        <View className="flex-row items-center">
                          <Text className="text-gray-400 text-xs mr-2">
                            {hareket.ZorlukSeviyesi}
                          </Text>
                          <Ionicons
                            name="add-circle-outline"
                            size={16}
                            color={category.color}
                          />
                        </View>
                      </View>

                      {/* Content */}
                      <Text className="text-white text-sm font-semibold mb-1">
                        {hareket.HareketAdi}
                      </Text>
                      <Text className="text-gray-500 text-xs">
                        Programa eklemek için tıklayın
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Alt Bilgi */}
        <View className="mx-6 mb-8">
          <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/20 rounded-2xl p-4">
            <View className="flex-row items-center">
              <Ionicons name="information-circle" size={20} color="#21BBD5" />
              <Text className="text-[#21BBD5] text-sm font-semibold ml-2">
                Nasıl Çalışır?
              </Text>
            </View>
            <Text className="text-gray-300 text-sm mt-2 leading-5">
              1. "Program Oluştur" butonuna tıklayın{"\n"}
              2. Program adını girin{"\n"}
              3. Yukarıdaki kategorilerden istediğiniz hareketleri seçin{"\n"}
              4. Programınız "Hazır Programlar" sekmesinde görünecek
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
