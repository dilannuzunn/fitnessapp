import React from "react";
import { View, ScrollView } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";

export default function HareketlerScreen() {
  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Hareketler"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {/* Empty State */}
        <View className="flex-1 items-center justify-center mt-20">
          <Ionicons name="trending-up-outline" size={64} color="#6B7280" />
          <Text className="text-gray-400 text-lg mt-4 text-center">
            Hareketler ekranı yakında aktif olacak
          </Text>
          <Text className="text-gray-500 text-sm mt-2 text-center px-8">
            Bu bölümde üye aktiviteleri, giriş-çıkış raporları ve diğer
            hareketleri takip edebileceksiniz.
          </Text>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="admin" activeTab="movements" />
    </View>
  );
}
