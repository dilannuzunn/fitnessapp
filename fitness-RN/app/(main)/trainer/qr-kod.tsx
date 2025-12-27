import React, { useState, useEffect } from "react";
import { View, ScrollView, ActivityIndicator } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { qrService, MyEntryResponse } from "@/services/shared/qrService";

export default function TrainerQRScreen() {
  const [entries, setEntries] = useState<MyEntryResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    try {
      setLoading(true);
      const data = await qrService.getMyEntries();
      setEntries(data);
    } catch (error) {
      console.error("Error loading entries:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("tr-TR");
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="MyQR" showBackButton={true} showMenuButton={false} />

      <ScrollView className="flex-1 px-4 pt-6">
        {/* Giriş/Çıkış Kayıtları */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <Text className="text-white font-bold text-lg mb-4">
            Giriş/Çıkış Kayıtları
          </Text>

          {/* Başlık Satırı */}
          <View className="flex-row justify-between pb-3 border-b border-gray-600 mb-3">
            <View className="flex-1">
              <Text className="text-[#21BBD5] font-semibold text-sm">
                Giriş
              </Text>
            </View>
            <View className="flex-1 items-end">
              <Text className="text-[#FF6B6B] font-semibold text-sm">
                Çıkış
              </Text>
            </View>
          </View>

          {loading ? (
            <View className="items-center py-8">
              <ActivityIndicator size="large" color="#21BBD5" />
            </View>
          ) : entries.length === 0 ? (
            <View className="items-center py-8">
              <Ionicons name="list-outline" size={48} color="#6B7280" />
              <Text className="text-gray-400 text-center mt-3">
                Henüz giriş/çıkış kaydı bulunmuyor
              </Text>
            </View>
          ) : (
            entries.map((entry, index) => (
              <View
                key={index}
                className="flex-row justify-between py-3 border-b border-gray-600 last:border-b-0"
              >
                {/* Giriş Bilgisi */}
                <View className="flex-1">
                  <Text className="text-white font-medium text-sm">
                    {formatDate(entry.GirisZamani)}
                  </Text>
                  <Text className="text-[#21BBD5] text-xs mt-1">
                    {formatTime(entry.GirisZamani)}
                  </Text>
                </View>

                {/* Çıkış Bilgisi */}
                <View className="flex-1 items-end">
                  {entry.CikisZamani ? (
                    <>
                      <Text className="text-white font-medium text-sm">
                        {formatDate(entry.CikisZamani)}
                      </Text>
                      <Text className="text-[#FF6B6B] text-xs mt-1">
                        {formatTime(entry.CikisZamani)}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-gray-500 text-xs">
                      Çıkış yapılmadı
                    </Text>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="qr" />
    </View>
  );
}
