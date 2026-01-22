import React, { useEffect } from "react";
import {
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useBildirimStore } from "@/store/member/bildirimStore";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

export default function BildirimlerScreen() {
  const { bildirimler, loading, error, loadBildirimler, markAsRead } =
    useBildirimStore();

  // Sayfa açıldığında bildirimler yükle
  useFocusEffect(
    useCallback(() => {
      console.log("📄 Bildirimler sayfası açıldı, yükleniyor...");
      console.log("📄 Store state:", {
        bildirimler: bildirimler.length,
        loading,
        error,
      });
      loadBildirimler();
    }, [loadBildirimler]),
  );

  // Hata oluştuğunda alert göster
  useEffect(() => {
    if (error) {
      console.error("📄 Bildirimler Hata:", error);
      Alert.alert("Hata", error);
    }
  }, [error]);

  // Bildirimler yüklendi
  useEffect(() => {
    console.log("📄 Bildirimler güncellendi:", bildirimler.length, "adet");
  }, [bildirimler]);

  // Tarihi formatla
  const formatDate = (dateString: string, timeString: string): string => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      const diffMinutes = Math.floor(diffTime / (1000 * 60));

      if (diffMinutes < 60) {
        return `${diffMinutes} dakika önce`;
      } else if (diffHours < 24) {
        return `${diffHours} saat önce`;
      } else if (diffDays < 7) {
        return `${diffDays} gün önce`;
      } else {
        return date.toLocaleDateString("tr-TR");
      }
    } catch {
      return "Az önce";
    }
  };

  const handleMarkAsRead = (bildirim_kullanici_id: number) => {
    markAsRead(bildirim_kullanici_id);
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Bildirimler"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {loading ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">
              Bildirimler yükleniyor...
            </Text>
          </View>
        ) : bildirimler.length > 0 ? (
          <View className="pb-6">
            {bildirimler.map((notification) => (
              <View
                key={notification.bildirim_kullanici_id}
                className={`rounded-2xl p-4 mb-3 flex-row items-flex-start ${
                  notification.okundu
                    ? "bg-[#3A4857]"
                    : "bg-cyan-400/10 border-l-4 border-cyan-400"
                }`}
              >
                {/* Icon */}
                <View
                  className={`w-12 h-12 rounded-full justify-center items-center mr-4 ${
                    notification.okundu ? "bg-[#2A2C38]" : "bg-cyan-400/20"
                  }`}
                >
                  <Ionicons
                    name="notifications-outline"
                    size={24}
                    color={notification.okundu ? "#6B7280" : "#21BBD5"}
                  />
                </View>

                {/* Content */}
                <View className="flex-1">
                  <View className="flex-row justify-between items-start mb-1">
                    <Text
                      className={`text-base font-semibold flex-1 ${
                        notification.okundu ? "text-gray-300" : "text-white"
                      }`}
                    >
                      {notification.baslik}
                    </Text>
                    {!notification.okundu && (
                      <View className="w-2 h-2 rounded-full bg-cyan-400 mt-1 ml-2" />
                    )}
                  </View>
                  <Text className="text-gray-400 text-sm mb-2">
                    {notification.mesaj}
                  </Text>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-gray-500 text-xs">
                      {formatDate(
                        notification.olusturulma_tarihi,
                        notification.olusturulma_saati,
                      )}
                    </Text>
                    <View className="flex-row gap-2">
                      {!notification.okundu && (
                        <TouchableOpacity
                          onPress={() =>
                            handleMarkAsRead(notification.bildirim_kullanici_id)
                          }
                          className="p-2"
                        >
                          <Ionicons
                            name="checkmark-circle-outline"
                            size={18}
                            color="#21BBD5"
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className="flex items-center justify-center py-12">
            <Ionicons
              name="notifications-off-outline"
              size={80}
              color="#6B7280"
            />
            <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
              Bildirim Yok
            </Text>
            <Text className="text-gray-400 text-center text-base">
              Şu anda hiç bildiriminiz bulunmamaktadır
            </Text>
          </View>
        )}
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
