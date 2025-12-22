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
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://10.0.2.2:5196";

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
    []
  );
  const [isLoadingExercises, setIsLoadingExercises] = useState(false);

  // Backend'den hareketleri çek
  const fetchHareketler = async () => {
    if (!visible) return; // Modal açık değilse çekme

    setIsLoadingExercises(true);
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
        console.log("✅ Modal: Hareketler yüklendi:", data.length);
        setBackendHareketler(data);
      } else {
        console.error("❌ Modal: Hareketler yüklenemedi:", response.status);
      }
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
      `"${programName}" programı oluşturuldu!\n${selectedExercises.length} hareket eklendi.`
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
              {selectedExercises.length > 0 && (
                <Text className="text-gray-400 text-xs">
                  {selectedExercises.length * 3} dakika
                </Text>
              )}
            </View>
          </View>

          {/* Hareketler Başlığı */}
          <Text className="text-white text-lg font-bold mb-4">
            Tüm Hareketler ({availableExercises.length})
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
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              {availableExercises.map((exercise, index) => {
                const isSelected = selectedExercises.includes(exercise.name);
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => toggleExercise(exercise.name)}
                    className={`flex-row items-center p-4 rounded-xl mb-2 border-2 ${
                      isSelected
                        ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                        : "bg-[#4A5568] border-gray-600"
                    }`}
                    activeOpacity={0.8}
                  >
                    {/* Sol taraf */}
                    <View className="flex-1">
                      <Text
                        className={`text-base font-semibold ${
                          isSelected ? "text-white" : "text-gray-300"
                        }`}
                      >
                        {exercise.name}
                      </Text>
                      <Text
                        className="text-xs font-medium mt-1"
                        style={{ color: exercise.color }}
                      >
                        {exercise.category} • 3 set x 12 tekrar
                      </Text>
                    </View>

                    {/* Sağ taraf - Seçim ikonu */}
                    <View className="ml-3">
                      {isSelected ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color="#21BBD5"
                        />
                      ) : (
                        <Ionicons
                          name="add-circle-outline"
                          size={24}
                          color="#6B7280"
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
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
