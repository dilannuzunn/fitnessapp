import React from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";

export default function BildirimlerScreen() {
  const notifications = [
    {
      id: 1,
      title: "Grup Dersi Başlıyor",
      message: "Yoga dersiniz yarın 09:00'da başlayacak",
      icon: "people-outline",
      time: "2 saat önce",
      read: false,
    },
    {
      id: 2,
      title: "Aboneliğiniz Güncellenecek",
      message: "Aboneliğiniz 5 gün sonra yenilenmek üzere",
      icon: "card-outline",
      time: "1 gün önce",
      read: false,
    },
    {
      id: 3,
      title: "Antrenör Başvurusu Onaylandı",
      message: "Ali Yılmaz ile randevunuz onaylandı",
      icon: "checkmark-circle-outline",
      time: "3 gün önce",
      read: true,
    },
    {
      id: 4,
      title: "Yeni Grup Dersi Eklendi",
      message: "Pilates dersine katılabilirsiniz",
      icon: "add-circle-outline",
      time: "1 hafta önce",
      read: true,
    },
  ];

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
        {notifications.length > 0 ? (
          <View className="pb-6">
            {notifications.map((notification) => (
              <View
                key={notification.id}
                className={`rounded-2xl p-4 mb-3 flex-row items-flex-start ${
                  notification.read
                    ? "bg-[#3A4857]"
                    : "bg-cyan-400/10 border-l-4 border-cyan-400"
                }`}
              >
                {/* Icon */}
                <View
                  className={`w-12 h-12 rounded-full justify-center items-center mr-4 ${
                    notification.read ? "bg-[#2A2C38]" : "bg-cyan-400/20"
                  }`}
                >
                  <Ionicons
                    name={notification.icon as any}
                    size={24}
                    color={notification.read ? "#6B7280" : "#21BBD5"}
                  />
                </View>

                {/* Content */}
                <View className="flex-1">
                  <View className="flex-row justify-between items-center mb-1">
                    <Text
                      className={`text-base font-semibold ${
                        notification.read ? "text-gray-300" : "text-white"
                      }`}
                    >
                      {notification.title}
                    </Text>
                    {!notification.read && (
                      <View className="w-2 h-2 rounded-full bg-cyan-400" />
                    )}
                  </View>
                  <Text className="text-gray-400 text-sm mb-2">
                    {notification.message}
                  </Text>
                  <Text className="text-gray-500 text-xs">
                    {notification.time}
                  </Text>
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
