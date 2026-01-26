// components/CreateProgramModal.tsx
import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { Program, Exercise } from "@/store/programStore";
import { apiClient } from "../services/apiClient";

// Backend'den gelen hareket verisi için interface
interface BackendHareket {
  HareketId: number;
  HareketAdi: string;
  ZorlukSeviyesi: string;
  HareketMedia?: string;
  KategoriAdlari: string[];
}

interface CreateProgramModalProps {
  visible: boolean;
  onClose: () => void;
  exercises?: string[]; // Artık kullanmayacağız
  onProgramCreated?: () => void;
  onAddProgram?: (program: Program) => void;
}

export default function CreateProgramModal({
  visible,
  onClose,
  onProgramCreated,
  onAddProgram,
}: CreateProgramModalProps) {
  const [programName, setProgramName] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
  const [backendHareketler, setBackendHareketler] = useState<BackendHareket[]>(
    [],
  );
  const [isLoadingExercises, setIsLoadingExercises] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Backend'den hareketleri çek
  const fetchHareketler = async () => {
    if (!visible) return; // Modal açık değilse çekme

    setIsLoadingExercises(true);
    try {
      const data: BackendHareket[] =
        await apiClient.get<BackendHareket[]>("/uye/Hareket");
      console.log("✅ Modal: Hareketler yüklendi:", data.length);
      setBackendHareketler(data);
    } catch (error) {
      console.error("❌ Modal: Hareketler API hatası:", error);
    } finally {
      setIsLoadingExercises(false);
    }
  };

  // Modal açıldığında hareketleri çek
  useEffect(() => {
    if (visible) {
      fetchHareketler();
    }
  }, [visible]);

  // Backend hareketlerini frontend formatına çevir
  const availableExercises = backendHareketler.map((hareket) => ({
    name: hareket.HareketAdi,
    category: hareket.KategoriAdlari[0] || "Genel",
    color: getColorByCategory(hareket.KategoriAdlari[0] || "Genel"),
  }));

  // Tüm kategorileri al
  const allCategories = Array.from(
    new Set(backendHareketler.map((h) => h.KategoriAdlari[0] || "Genel")),
  );

  // Arama ve filtrelemeye göre hareketleri filtrele
  const filteredHareketler = backendHareketler.filter((hareket) => {
    const category = hareket.KategoriAdlari[0] || "Genel";
    const matchesSearch = hareket.HareketAdi.toLowerCase().includes(
      searchText.toLowerCase(),
    );
    const matchesCategory =
      selectedCategory === null || category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Kategoriye göre renk belirle
  function getColorByCategory(category: string): string {
    const colorMap: { [key: string]: string } = {
      "Full Body": "#4F93FF",
      Göğüs: "#21BBD5",
      Kollar: "#4F93FF",
      Bacaklar: "#21BBD5",
      Sırt: "#4F93FF",
      Karın: "#21BBD5",
    };
    return colorMap[category] || "#4F93FF";
  }

  const toggleExercise = (exerciseName: string) => {
    setSelectedExercises((prev) => {
      if (prev.includes(exerciseName)) {
        return prev.filter((ex) => ex !== exerciseName);
      } else {
        return [...prev, exerciseName];
      }
    });
  };

  const handleCreateProgram = () => {
    if (!programName.trim()) {
      Alert.alert("Hata", "Program adı gereklidir!");
      return;
    }

    if (selectedExercises.length === 0) {
      Alert.alert("Hata", "En az bir hareket seçmelisiniz!");
      return;
    }

    console.log("🔍 Modal: Seçilen hareketler:", selectedExercises);

    // Backend için program datası oluştur - sadece selectedExercises gönder
    const programData = {
      name: programName.trim(),
      selectedExercises: selectedExercises, // Direkt backend hareket isimlerini gönder
      exerciseCount: selectedExercises.length,
    };

    console.log("🔍 Modal: Backend'e gönderilecek data:", programData);

    if (onAddProgram) {
      onAddProgram(programData as any);
    }

    resetForm();
    if (onProgramCreated) {
      onProgramCreated();
    }
    onClose();

    Alert.alert(
      "Başarılı!",
      `"${programName}" programı oluşturuldu!\n${selectedExercises.length} hareket eklendi.`,
    );
  };

  const resetForm = () => {
    setProgramName("");
    setSelectedExercises([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/60 justify-center items-center p-4">
        <View className="bg-[#3A3D4A] rounded-2xl p-6 w-full h-[85%]">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-white text-xl font-bold">
              Program Oluştur
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              className="w-8 h-8 rounded-full bg-gray-600 items-center justify-center"
            >
              <Ionicons name="close" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Program Adı */}
          <View className="mb-4">
            <Text className="text-gray-300 text-sm mb-2 font-medium">
              Program Adı *
            </Text>
            <TextInput
              value={programName}
              onChangeText={setProgramName}
              placeholder="Örn: Kuvvet Antrenmanım"
              placeholderTextColor="#9CA3AF"
              className="bg-[#4A5568] text-white p-4 rounded-xl text-base border border-gray-600"
            />
          </View>

          {/* Seçilen Hareketler */}
          <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-3 mb-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-[#21BBD5] text-sm font-semibold">
                Seçilen: {selectedExercises.length} hareket
              </Text>
              {selectedExercises.length > 0}
            </View>
          </View>

          {/* Arama Alanı */}
          <View className="mb-4">
            <Text className="text-gray-300 text-xs mb-2 font-medium">
              Hareket Ara
            </Text>
            <View className="flex-row items-center bg-[#4A5568] rounded-xl px-4 py-3 border border-gray-600">
              <Ionicons name="search" size={18} color="#9CA3AF" />
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Hareket adı yazın..."
                placeholderTextColor="#9CA3AF"
                className="flex-1 text-white ml-2"
              />
              {searchText !== "" && (
                <TouchableOpacity onPress={() => setSearchText("")}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Kategori Filtreleme */}
          {allCategories.length > 0 && (
            <View className="mb-4">
              <Text className="text-gray-300 text-xs mb-2 font-medium">
                Kategori Filtrele
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="flex-row"
                contentContainerStyle={{ paddingRight: 8 }}
              >
                {/* Tümü Butonu */}
                <TouchableOpacity
                  onPress={() => setSelectedCategory(null)}
                  className={`px-4 py-2 rounded-full mr-2 border ${
                    selectedCategory === null
                      ? "bg-[#21BBD5] border-[#21BBD5]"
                      : "bg-[#4A5568] border-gray-600"
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      selectedCategory === null ? "text-white" : "text-gray-300"
                    }`}
                  >
                    Tümü
                  </Text>
                </TouchableOpacity>

                {/* Kategori Butonları */}
                {allCategories.map((category) => {
                  const categoryColor = getColorByCategory(category);
                  const isSelected = selectedCategory === category;

                  return (
                    <TouchableOpacity
                      key={category}
                      onPress={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded-full mr-2 border ${
                        isSelected
                          ? "border-[#21BBD5]"
                          : "bg-[#4A5568] border-gray-600"
                      }`}
                      style={{
                        backgroundColor: isSelected
                          ? `${categoryColor}30`
                          : undefined,
                      }}
                    >
                      <Text
                        className="text-xs font-bold"
                        style={{
                          color: isSelected ? categoryColor : "#9CA3AF",
                        }}
                      >
                        {category}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Hareketler Başlığı */}
          <Text className="text-white text-lg font-bold mb-3">
            Hareketler ({filteredHareketler.length})
          </Text>

          {/* Loading veya hareket listesi */}
          {isLoadingExercises ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#21BBD5" />
              <Text className="text-gray-400 mt-4">
                Hareketler yükleniyor...
              </Text>
            </View>
          ) : availableExercises.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <Ionicons name="warning-outline" size={48} color="#FF6B6B" />
              <Text className="text-gray-400 mt-4 text-center">
                Hareket bulunamadı.{"\n"}Backend bağlantısını kontrol edin.
              </Text>
            </View>
          ) : (
            <View className="flex-1">
              {/* Tablo Başlığı */}
              <View className="flex-row mb-2 px-2">
                <View className="flex-1">
                  <Text className="text-gray-400 text-xs font-bold">
                    KATEGORİ
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-gray-400 text-xs font-bold">
                    HAREKET
                  </Text>
                </View>
                <View className="w-24">
                  <Text className="text-gray-400 text-xs font-bold">
                    ZORLUK
                  </Text>
                </View>
              </View>

              {/* Tablo Satırları */}
              <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                {filteredHareketler.length === 0 ? (
                  <View className="flex-1 justify-center items-center py-8">
                    <Ionicons name="search-outline" size={40} color="#6B7280" />
                    <Text className="text-gray-400 mt-3 text-center">
                      {searchText || selectedCategory
                        ? "Sonuç bulunamadı"
                        : "Hareket yok"}
                    </Text>
                  </View>
                ) : (
                  filteredHareketler.map((hareket, index) => {
                    const isSelected = selectedExercises.includes(
                      hareket.HareketAdi,
                    );
                    const category = hareket.KategoriAdlari[0] || "Genel";
                    const categoryColor = getColorByCategory(category);

                    return (
                      <TouchableOpacity
                        key={index}
                        onPress={() => toggleExercise(hareket.HareketAdi)}
                        className={`flex-row items-center px-2 py-3 mb-1 rounded-lg border ${
                          isSelected
                            ? "bg-[#21BBD5]/15 border-[#21BBD5]"
                            : "bg-[#3A4857] border-[#4A5A6E]"
                        }`}
                        activeOpacity={0.7}
                      >
                        {/* Kategori Sütunu */}
                        <View className="flex-1">
                          <View
                            className="px-2 py-1.5 rounded-md self-start"
                            style={{
                              backgroundColor: `${categoryColor}20`,
                            }}
                          >
                            <Text
                              className="text-xs font-bold"
                              style={{ color: categoryColor }}
                            >
                              {category}
                            </Text>
                          </View>
                        </View>

                        {/* Hareket Adı Sütunu */}
                        <View className="flex-1">
                          <Text
                            className={`text-sm font-semibold ${
                              isSelected ? "text-white" : "text-gray-300"
                            }`}
                            numberOfLines={2}
                          >
                            {hareket.HareketAdi}
                          </Text>
                        </View>

                        {/* Zorluk Seviyesi Sütunu */}
                        <View className="w-24 flex-row items-center justify-between">
                          <View
                            className="px-2 py-1 rounded-md"
                            style={{
                              backgroundColor: `${categoryColor}20`,
                            }}
                          >
                            <Text
                              className="text-xs font-bold"
                              style={{ color: categoryColor }}
                            >
                              {hareket.ZorlukSeviyesi}
                            </Text>
                          </View>

                          {/* Seçim İkonu */}
                          <View className="ml-1">
                            {isSelected ? (
                              <Ionicons
                                name="checkmark-circle"
                                size={20}
                                color="#21BBD5"
                              />
                            ) : (
                              <Ionicons
                                name="add-circle-outline"
                                size={20}
                                color="#6B7280"
                              />
                            )}
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            </View>
          )}

          {/* Alt Butonlar */}
          <View className="flex-row gap-3 mt-4">
            <TouchableOpacity
              onPress={handleClose}
              className="flex-1 bg-gray-600 p-4 rounded-xl"
            >
              <Text className="text-white text-center font-medium text-base">
                İptal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCreateProgram}
              className={`flex-1 p-4 rounded-xl ${
                programName.trim() && selectedExercises.length > 0
                  ? "bg-[#21BBD5]"
                  : "bg-gray-500"
              }`}
              disabled={!programName.trim() || selectedExercises.length === 0}
            >
              <Text className="text-white text-center font-medium text-base">
                Oluştur ({selectedExercises.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
