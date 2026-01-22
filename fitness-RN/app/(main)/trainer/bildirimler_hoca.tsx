import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import {
  trainerNotificationService,
  TrainerNotification,
} from "@/services/trainer/trainerNotificationService";

export default function TrainerBildirimlerHocaScreen() {
  const [notifications, setNotifications] = useState<TrainerNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      console.log("🔄 Trainer bildirimleri yükleniyor...");
      setLoading(true);
      const data = await trainerNotificationService.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error("❌ Bildirim yükleme hatası:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationPress = async (notification: TrainerNotification) => {
    if (!notification.okundu) {
      // Bildirimi okundu olarak işaretle
      const success = await trainerNotificationService.markAsRead(
        notification.bildirim_kullanici_id,
      );
      if (success) {
        // Local state'i güncelle
        setNotifications((prev) =>
          prev.map((n) =>
            n.bildirim_kullanici_id === notification.bildirim_kullanici_id
              ? { ...n, okundu: true, okundugu_tarih: new Date().toISOString() }
              : n,
          ),
        );
      }
    }
  };

  const formatDateTime = (date: string, time: string) => {
    try {
      console.log(
        "🔍 Debug formatDateTime - date:",
        date,
        "time:",
        time,
        "types:",
        typeof date,
        typeof time,
      );

      // Null/undefined kontrolü
      if (!date) {
        console.warn("⚠️ Tarih boş!");
        return "Az önce";
      }

      let dateTime: Date;

      // Farklı format denemelerini sırayla yap
      const attempts = [
        // 1. Direkt Date constructor
        () => new Date(date),

        // 2. Date + Time kombinasyonu
        () => new Date(`${date} ${time || "00:00:00"}`),

        // 3. ISO format kombinasyonu
        () => new Date(`${date}T${time || "00:00:00"}`),

        // 4. Manuel parsing
        () => {
          // C# DateTime format: "2024-01-15T14:30:00" veya "2024-01-15 14:30:00"
          let dateStr = date.toString();
          if (time) {
            dateStr = dateStr.includes("T") ? dateStr : `${date}T${time}`;
          }
          return new Date(dateStr);
        },

        // 5. Timestamp kontrolü
        () => {
          const timestamp = parseInt(date);
          return isNaN(timestamp) ? null : new Date(timestamp);
        },
      ];

      let validDateTime = null;
      for (let i = 0; i < attempts.length; i++) {
        try {
          const result = attempts[i]();
          if (result && !isNaN(result.getTime())) {
            validDateTime = result;
            console.log(
              `✅ Format başarılı (attempt ${i + 1}):`,
              validDateTime,
            );
            break;
          }
        } catch (e) {
          console.log(`❌ Attempt ${i + 1} failed:`, e);
        }
      }

      if (!validDateTime) {
        console.error("❌ Hiçbir format çalışmadı!");
        return "Az önce";
      }

      const now = new Date();
      const diff = now.getTime() - validDateTime.getTime();

      console.log("🕐 Time calculation:", {
        now: now.toISOString(),
        dateTime: validDateTime.toISOString(),
        diff: diff,
        diffMinutes: Math.floor(diff / 60000),
      });

      if (diff < 0) return "Şimdi"; // Gelecek tarihi

      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return "Şimdi";
      if (minutes < 60) return `${minutes} dakika önce`;
      if (hours < 24) return `${hours} saat önce`;
      return `${days} gün önce`;
    } catch (error) {
      console.error("❌ formatDateTime error:", error, { date, time });
      return "Az önce";
    }
  };

  const getIconForNotification = (baslik: string) => {
    if (baslik.includes("Üye") || baslik.includes("Kayıt"))
      return "person-add-outline";
    if (baslik.includes("Grup") || baslik.includes("Ders"))
      return "people-outline";
    if (baslik.includes("Özel") || baslik.includes("Antrenman"))
      return "fitness-outline";
    if (baslik.includes("Program")) return "calendar-outline";
    if (baslik.includes("Salon") || baslik.includes("Kapasite"))
      return "alert-circle-outline";
    return "notifications-outline";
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
      >
        {loading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-white mt-4">Bildirimler yükleniyor...</Text>
          </View>
        ) : notifications.length > 0 ? (
          <View className="pb-6">
            {notifications.map((notification) => (
              <TouchableOpacity
                key={notification.bildirim_kullanici_id}
                onPress={() => handleNotificationPress(notification)}
                className={`rounded-2xl p-4 mb-3 flex-row items-flex-start ${
                  notification.okundu
                    ? "bg-[#3A4857]"
                    : "bg-cyan-400/10 border-l-4 border-cyan-400"
                }`}
                activeOpacity={0.7}
              >
                {/* Icon */}
                <View
                  className={`w-12 h-12 rounded-full justify-center items-center mr-4 ${
                    notification.okundu ? "bg-[#2A2C38]" : "bg-cyan-400/20"
                  }`}
                >
                  <Ionicons
                    name={getIconForNotification(notification.baslik) as any}
                    size={24}
                    color={notification.okundu ? "#6B7280" : "#21BBD5"}
                  />
                </View>

                {/* Content */}
                <View className="flex-1">
                  <View className="flex-row justify-between items-center mb-1">
                    <Text
                      className={`text-base font-semibold ${
                        notification.okundu ? "text-gray-300" : "text-white"
                      }`}
                    >
                      {notification.baslik}
                    </Text>
                    {!notification.okundu && (
                      <View className="w-2 h-2 rounded-full bg-cyan-400" />
                    )}
                  </View>
                  <Text className="text-gray-400 text-sm mb-2">
                    {notification.mesaj}
                  </Text>
                  <Text className="text-gray-500 text-xs">
                    {formatDateTime(
                      notification.olusturulma_tarihi,
                      notification.olusturulma_saati,
                    )}
                  </Text>
                </View>
              </TouchableOpacity>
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

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
