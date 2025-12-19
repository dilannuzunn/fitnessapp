import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import {
  memberTrainerService,
  type MemberTrainerResponse,
} from "@/services/member/memberTrainerService";

export default function AntrenerlerScreen() {
  const [trainers, setTrainers] = useState<MemberTrainerResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTrainers();
  }, []);

  const loadTrainers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await memberTrainerService.getAllTrainers();
      setTrainers(data);
    } catch (err: any) {
      console.error("Error loading trainers:", err);
      setError("Antrenörler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Antrenörler"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
      >
        {loading && (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Yükleniyor...</Text>
          </View>
        )}

        {error && (
          <View className="bg-red-900 rounded-lg p-4 mb-4">
            <Text className="text-red-200 text-center text-sm">{error}</Text>
            <TouchableOpacity
              className="bg-red-700 px-3 py-2 rounded-lg mt-2"
              onPress={loadTrainers}
            >
              <Text className="text-white text-center text-sm font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && trainers.length > 0 ? (
          <View>
            <Text className="text-white text-lg font-semibold mb-4">
              Salonumuzun Antrenörleri
            </Text>

            {trainers.map((trainer) => (
              <View
                key={trainer.Id}
                className="bg-[#3A4857] rounded-2xl p-4 mb-4 flex-row items-center"
              >
                {/* Avatar */}
                <View className="w-16 h-16 rounded-full bg-[#21BBD5] justify-center items-center mr-4">
                  {trainer.AntrenorBilgi?.Fotograf ? (
                    <Image
                      source={{ uri: trainer.AntrenorBilgi.Fotograf }}
                      style={{ width: 64, height: 64, borderRadius: 32 }}
                    />
                  ) : (
                    <Ionicons name="person" size={32} color="#2A2C38" />
                  )}
                </View>

                {/* Trainer Info */}
                <View className="flex-1">
                  <Text className="text-white text-lg font-semibold mb-1">
                    {trainer.Ad} {trainer.Soyad}
                  </Text>
                  <Text className="text-gray-400 text-sm mb-2">
                    {trainer.AntrenorBilgi?.Uzmanliklar?.join(", ") ||
                      "Genel Antrenör"}
                  </Text>
                  {trainer.Telefon && (
                    <Text className="text-cyan-400 text-sm">
                      {trainer.Telefon}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          !loading && (
            <View className="flex items-center justify-center py-12">
              <Ionicons name="people-outline" size={80} color="#6B7280" />
              <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
                Antrenör Bulunamadı
              </Text>
              <Text className="text-gray-400 text-center text-base">
                Şu anda salonda aktif antrenör bulunmamaktadır.
              </Text>
            </View>
          )
        )}
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
