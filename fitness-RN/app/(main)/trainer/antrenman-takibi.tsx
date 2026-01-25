// app/(main)/trainer/antrenman-takibi.tsx
import React, { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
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
  const [backendHareketler, setBackendHareketler] = useState<BackendHareket[]>(
    [],
  );
  const [totalExercises, setTotalExercises] = useState(0);

  // Kategoriye göre renk belirle
  const getCategoryColor = (category: string): string => {
    const colorMap: { [key: string]: string } = {
      "Full Body": "#4F93FF",
      Göğüs: "#21BBD5",
      Kollar: "#FF6B6B",
      Bacaklar: "#4ECDC4",
      Sırt: "#45B7D1",
      Karın: "#96CEB4",
    };
    return colorMap[category] || "#4F93FF";
  };

  // Backend'den hareketleri çek
  const fetchHareketler = async () => {
    try {
      const data: BackendHareket[] =
        await apiClient.get<BackendHareket[]>("/uye/Hareket");
      console.log("✅ Hareketler yüklendi:", data);
      setBackendHareketler(data);
      setTotalExercises(data.length);
    } catch (error) {
      console.error("❌ Hareketler API hatası:", error);
    }
  };

  // Backend'den hazır programları çek
  const fetchHazirProgramlar = async () => {
    try {
      const data = await apiClient.get<any[]>("/antrenor/HazirProgram");
      console.log("✅ Hazır programlar yüklendi:", data);
    } catch (error) {
      console.error("❌ Hazır programlar API hatası:", error);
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
        {/* Hareket Kategorileri - Tablo Formatı */}
        <View className="bg-[#2A2C38] rounded-xl overflow-hidden">
          {/* Tablo Başlığı */}
          <View className="flex-row px-4 py-3 bg-[#3A4857] border-b border-[#4A5A6E]">
            <View className="w-24 items-center justify-center">
              <Text className="text-gray-400 text-xs font-bold">KATEGORİ</Text>
            </View>
            <View className="flex-1 items-center justify-center">
              <Text className="text-gray-400 text-xs font-bold">HAREKET</Text>
            </View>
            <View className="w-24 items-center justify-center">
              <Text className="text-gray-400 text-xs font-bold">ZORLUK</Text>
            </View>
          </View>

          {/* Tüm Hareketler */}
          {backendHareketler.length === 0 ? (
            <View className="items-center py-8">
              <Ionicons name="alert-circle-outline" size={40} color="#6B7280" />
              <Text className="text-gray-400 mt-3">Hareket bulunamadı</Text>
            </View>
          ) : (
            backendHareketler.map((hareket, index) => {
              const category = hareket.KategoriAdlari[0] || "Genel";
              const categoryColor = getCategoryColor(category);

              return (
                <View
                  key={index}
                  className={`flex-row items-center px-4 py-3 ${
                    index !== backendHareketler.length - 1
                      ? "border-b border-[#3A4857]"
                      : ""
                  }`}
                >
                  {/* Kategori Sütunu */}
                  <View className="w-24 items-center justify-center">
                    <View
                      className="px-2 py-1.5 rounded-md"
                      style={{
                        backgroundColor: `${categoryColor}20`,
                      }}
                    >
                      <Text
                        className="text-xs font-bold"
                        style={{ color: categoryColor }}
                      >
                        {category.length > 8
                          ? category.substring(0, 8)
                          : category}
                      </Text>
                    </View>
                  </View>

                  {/* Hareket Adı Sütunu */}
                  <View className="flex-1 items-center justify-center">
                    <Text className="text-white text-sm font-medium">
                      {hareket.HareketAdi}
                    </Text>
                  </View>

                  {/* Zorluk Seviyesi Sütunu */}
                  <View className="w-24 items-center justify-center">
                    <View
                      className="px-2 py-1 rounded-full"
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
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
