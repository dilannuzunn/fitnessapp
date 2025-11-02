import React, { useMemo } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useTrainerStorage } from "@/context/TrainerStorageContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { usePackageStorage } from "@/context/PackageStorageContext";
import { Ionicons } from "@expo/vector-icons";

export default function AntrenerlerScreen() {
  const { profile } = useUserProfile();
  const { getPackageByName } = usePackageStorage();
  const { trainers } = useTrainerStorage();

  // Üyenin paketinde özel ders olup olmadığını kontrol et
  const userPackage = useMemo(() => {
    return getPackageByName(profile.package || "");
  }, [profile.package, getPackageByName]);

  const hasPrivateLessons = useMemo(() => {
    if (!userPackage?.features) return false;
    return userPackage.features.some(
      (feature: string) =>
        feature.toLowerCase().includes("özel ders") ||
        feature.toLowerCase().includes("personal trainer")
    );
  }, [userPackage]);

  // Özel ders veren antrenörleri filtrele
  const availableTrainers = useMemo(() => {
    return trainers.filter((trainer) => trainer.offersPrivateLessons === true);
  }, [trainers]);

  const handleSelectTrainer = (trainer: any) => {
    Alert.alert(
      "Antrenör Seç",
      `${trainer.name} ile bir seans randevusu almak ister misiniz?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Evet",
          onPress: () => {
            Alert.alert(
              "Başarılı",
              `${trainer.name} antrenörü seçildi. Randevuşunuz tarafından kontrol edilecektir.`
            );
          },
        },
      ]
    );
  };

  if (!hasPrivateLessons) {
    return (
      <View className="flex-1 bg-[#2A2C38]">
        <PageHeader
          title="Antrenörler"
          showBackButton={true}
          showMenuButton={false}
        />

        <View className="flex-1 justify-center items-center px-6">
          <Ionicons name="lock-closed-outline" size={80} color="#6B7280" />
          <Text className="text-white text-xl font-bold mt-6 mb-4 text-center">
            Özel Ders Erişimi Yok
          </Text>
          <Text className="text-gray-400 text-center text-base leading-6 mb-8">
            Antrenörler sayfasına erişmek için paketinizde özel ders hizmeti
            bulunmalıdır.
          </Text>
          <Text className="text-cyan-400 text-sm text-center">
            Daha fazla bilgi için bize ulaşın.
          </Text>
        </View>

        <RoleBasedBottomNav role="member" activeTab="home" />
      </View>
    );
  }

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
              Sizin İçin Uygun Antrenörler
            </Text>

            {availableTrainers.map((trainer) => (
              <TouchableOpacity
                key={trainer.id}
                onPress={() => handleSelectTrainer(trainer)}
                className="bg-[#3A4857] rounded-2xl p-4 mb-4 flex-row items-center"
              >
                {/* Avatar */}
                <View className="w-16 h-16 rounded-full bg-[#21BBD5] justify-center items-center mr-4">
                  <Ionicons name="person" size={32} color="#2A2C38" />
                </View>

                {/* Trainer Info */}
                <View className="flex-1">
                  <Text className="text-white text-lg font-semibold mb-1">
                    {trainer.name}
                  </Text>
                  <Text className="text-gray-400 text-sm mb-2">
                    {trainer.specialty || "Genel Antrenör"}
                  </Text>
                  {trainer.phone && (
                    <Text className="text-cyan-400 text-xs">
                      {trainer.phone}
                    </Text>
                  )}
                </View>

                {/* Arrow Icon */}
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color="#21BBD5"
                  style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>
            ))}

            {/* Info Banner */}
            <View className="bg-cyan-400/10 border border-cyan-400/30 rounded-xl p-4 mb-6">
              <View className="flex-row items-flex-start">
                <Ionicons
                  name="information-circle"
                  size={24}
                  color="#06B6D4"
                  style={{ marginRight: 12, marginTop: 2 }}
                />
                <Text className="text-gray-300 text-sm flex-1">
                  Antrenör seçtikten sonra, hoca size ait randevunuzu kontrol
                  edecek ve onaylayacaktır.
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View className="flex items-center justify-center py-12">
            <Ionicons name="people-outline" size={80} color="#6B7280" />
            <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
              Antrenör Bulunamadı
            </Text>
            <Text className="text-gray-400 text-center text-base">
              Şu anda özel ders hizmeti veren antrenör bulunmamaktadır.
            </Text>
          </View>
        )}
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
