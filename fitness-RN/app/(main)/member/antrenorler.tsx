import React, { useMemo } from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useTrainerStore } from "@/store/trainerStore";
import { Ionicons } from "@expo/vector-icons";

export default function AntrenerlerScreen() {
  const { trainers } = useTrainerStore();

  // Salona kayıtlı olan tüm antrenörleri göster (izinli olanlar hariç)
  const availableTrainers = useMemo(() => {
    return trainers.filter(
      (trainer) =>
        trainer.AntrenorBilgi && trainer.AntrenorBilgi.İzinDurumu === 0
    );
  }, [trainers]);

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
        {availableTrainers.length > 0 ? (
          <View>
            <Text className="text-white text-lg font-semibold mb-4">
              Salonumuzun Antrenörleri
            </Text>

            {availableTrainers.map((trainer) => (
              <View
                key={trainer.Id}
                className="bg-[#3A4857] rounded-2xl p-4 mb-4 flex-row items-center"
              >
                {/* Avatar */}
                <View className="w-16 h-16 rounded-full bg-[#21BBD5] justify-center items-center mr-4">
                  <Ionicons name="person" size={32} color="#2A2C38" />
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
                    <Text className="text-cyan-400 text-s">
                      {trainer.Telefon}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className="flex items-center justify-center py-12">
            <Ionicons name="people-outline" size={80} color="#6B7280" />
            <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
              Antrenör Bulunamadı
            </Text>
            <Text className="text-gray-400 text-center text-base">
              Şu anda salonda aktif antrenör bulunmamaktadır.
            </Text>
          </View>
        )}
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
