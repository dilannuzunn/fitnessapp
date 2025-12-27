import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { qrService, AdminEntryResponse } from "@/services/shared/qrService";

export default function QRAdminScreen() {
  const [activeTab, setActiveTab] = useState<"uye" | "antrenor">("uye");
  const [entries, setEntries] = useState<AdminEntryResponse[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEntries();
  }, [activeTab]);

  const loadEntries = async () => {
    try {
      setLoading(true);
      const data =
        activeTab === "uye"
          ? await qrService.getAllMembersEntries()
          : await qrService.getAllTrainersEntries();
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
      <PageHeader
        title="QR Kod Yönetimi"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1 px-4 pt-6">
        {/* Segment Control - Üye/Antrenör */}
        <View className="bg-[#3A4857] rounded-2xl p-2 mb-4 flex-row">
          <TouchableOpacity
            onPress={() => setActiveTab("uye")}
            className={`flex-1 py-3 rounded-xl ${
              activeTab === "uye" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === "uye" ? "text-white" : "text-gray-400"
              }`}
            >
              Üye
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab("antrenor")}
            className={`flex-1 py-3 rounded-xl ${
              activeTab === "antrenor" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === "antrenor" ? "text-white" : "text-gray-400"
              }`}
            >
              Antrenör
            </Text>
          </TouchableOpacity>
        </View>

        {/* Giriş/Çıkış Kayıtları */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <Text className="text-white font-bold text-lg mb-4">
            {activeTab === "uye" ? "Üye" : "Antrenör"} Giriş/Çıkış Kayıtları
          </Text>

          {/* Başlık Satırı */}
          <View className="flex-row pb-3 border-b border-gray-600 mb-3">
            <View className="flex-1">
              <Text className="text-gray-400 font-semibold text-xs">
                Ad Soyad
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-[#21BBD5] font-semibold text-xs">
                Giriş
              </Text>
            </View>
            <View className="flex-1 items-end">
              <Text className="text-[#FF6B6B] font-semibold text-xs">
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
                Henüz {activeTab === "uye" ? "üye" : "antrenör"} giriş/çıkış
                kaydı bulunmuyor
              </Text>
            </View>
          ) : (
            entries.map((entry, index) => (
              <View
                key={index}
                className="flex-row py-3 border-b border-gray-600 last:border-b-0"
              >
                {/* Kullanıcı Adı */}
                <View className="flex-1">
                  <Text
                    className="text-white font-medium text-xs"
                    numberOfLines={2}
                  >
                    {entry.KullaniciAdi}
                  </Text>
                </View>

                {/* Giriş Bilgisi */}
                <View className="flex-1">
                  <Text className="text-white text-xs">
                    {formatDate(entry.GirisZamani)}
                  </Text>
                  <Text className="text-[#21BBD5] text-xs mt-0.5">
                    {formatTime(entry.GirisZamani)}
                  </Text>
                </View>

                {/* Çıkış Bilgisi */}
                <View className="flex-1 items-end">
                  {entry.CikisZamani ? (
                    <>
                      <Text className="text-white text-xs">
                        {formatDate(entry.CikisZamani)}
                      </Text>
                      <Text className="text-[#FF6B6B] text-xs mt-0.5">
                        {formatTime(entry.CikisZamani)}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-gray-500 text-xs">-</Text>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="admin" activeTab="qr" />
    </View>
  );
}
