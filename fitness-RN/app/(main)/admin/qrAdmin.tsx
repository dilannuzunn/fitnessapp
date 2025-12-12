import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { qrService } from "@/services/shared/qrService";

interface QREntryLog {
  KullaniciId: number;
  KullaniciAdi: string;
  GirisZamani: string;
}

export default function QRAdminScreen() {
  const [qrEntryLogs, setQrEntryLogs] = useState<QREntryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await qrService.getLastEntries();
      setQrEntryLogs(data);
    } catch (err) {
      console.error("Error loading QR entries:", err);
      setError("Giriş kayıtları yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleQRScan = () => {
    router.push("/(main)/shared/qr");
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="QR Kod Yönetimi"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1 px-4 pt-6">
        {/* QR Kod Tarama Bölümü */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <View className="flex-1 items-center mb-8">
            <Ionicons name="qr-code-outline" size={100} color="#21BBD5" />
          </View>
          <View className="items-center">
            <TouchableOpacity
              className="bg-[#21BBD5] rounded-xl py-3 px-8"
              onPress={handleQRScan}
            >
              <Text className="text-white text-center font-semibold">
                Kodu Tara
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Son Girişler */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <View className="flex-row items-center mb-4">
            <Text className="text-white font-bold text-lg">Son Girişler</Text>
          </View>

          {loading && (
            <View className="items-center py-8">
              <ActivityIndicator size="large" color="#21BBD5" />
              <Text className="text-gray-400 mt-4">Yükleniyor...</Text>
            </View>
          )}

          {!loading && error && (
            <View className="bg-red-900 rounded-lg p-3 mb-4">
              <Text className="text-red-200 text-center text-sm">{error}</Text>
              <TouchableOpacity
                className="bg-red-700 px-3 py-2 rounded-lg mt-2"
                onPress={loadEntries}
              >
                <Text className="text-white text-center text-sm font-medium">
                  Yeniden Yükle
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!loading &&
            qrEntryLogs.map((entry) => {
              const entryDate = new Date(entry.GirisZamani);
              return (
                <View
                  key={entry.KullaniciId}
                  className="flex-row items-center justify-between py-3 border-b border-gray-600 last:border-b-0"
                >
                  <View className="flex-row items-center">
                    <Ionicons
                      name="person-circle-outline"
                      size={24}
                      color="#21BBD5"
                    />
                    <Text className="text-white font-medium ml-3">
                      {entry.KullaniciAdi}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-sm">
                    {entryDate.toLocaleDateString("tr-TR")}{" "}
                    {entryDate.toLocaleTimeString("tr-TR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              );
            })}

          {qrEntryLogs.length === 0 && (
            <View className="items-center py-8">
              <Ionicons name="list-outline" size={48} color="#6B7280" />
              <Text className="text-gray-400 text-center mt-3">
                Henüz giriş kaydı bulunmuyor
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="admin" activeTab="qr" />
    </View>
  );
}
