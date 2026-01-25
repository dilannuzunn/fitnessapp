import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useTelafiDersStore } from "@/store/trainer/telafiDersStore";

interface TelafiDersDto {
  TelafiId: number;
  UyeAdSoyad: string;
  DersTuru: string;
  IptalTarihi: string;
  IptalSaati: string;
  YeniRandevuId: number | null;
  YeniTarih: string | null;
  YeniSaat: string | null;
  SonKullanimTarihi: string;
  KullanildiMi: boolean;
}

export default function TelafiDersleriScreen() {
  const [activeTab, setActiveTab] = useState<
    "bekleyen" | "planlanan" | "onaylandi" | "tamamlanan"
  >("bekleyen");
  const [refreshing, setRefreshing] = useState(false);
  const [isProcessing, setIsProcessing] = useState<number | null>(null);

  const {
    bekleyenler,
    planlananlar,
    tamamlananlar,
    loadTelafiPaneli,
    telafiOnayla,
    telafiReddet,
  } = useTelafiDersStore();

  useEffect(() => {
    loadTelafiPaneli();
  }, [loadTelafiPaneli]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadTelafiPaneli();
    } finally {
      setRefreshing(false);
    }
  }, [loadTelafiPaneli]);

  // Tamamlananlar'dan onaylanmış (KullanildiMi = false) olanları ayır
  const onaylandilan = tamamlananlar.filter(
    (t) => !t.KullanildiMi && t.YeniTarih,
  );

  const telafiDersleri =
    activeTab === "bekleyen"
      ? bekleyenler
      : activeTab === "planlanan"
        ? planlananlar
        : activeTab === "onaylandi"
          ? onaylandilan
          : tamamlananlar.filter((t) => t.KullanildiMi);

  const handleApprove = (telafiId: number) => {
    Alert.alert(
      "Telafi Onayı",
      "Bu telafi dersini onaylamak istiyor musunuz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Onayla",
          onPress: async () => {
            try {
              setIsProcessing(telafiId);
              await telafiOnayla(telafiId);
              Alert.alert("Başarılı", "Telafi dersi onaylandı.");
            } catch (error: any) {
              Alert.alert(
                "Hata",
                error?.response?.data?.message ||
                  "Telafi onaylanırken hata oluştu",
              );
            } finally {
              setIsProcessing(null);
            }
          },
        },
      ],
    );
  };

  const handleReject = (telafiId: number) => {
    Alert.alert(
      "Telafi Reddi",
      "Bu telafi talebini reddetmek istiyor musunuz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Reddet",
          style: "destructive",
          onPress: async () => {
            try {
              setIsProcessing(telafiId);
              await telafiReddet(telafiId);
              Alert.alert("Başarılı", "Telafi talebi reddedildi.");
            } catch (error: any) {
              Alert.alert(
                "Hata",
                error?.response?.data?.message ||
                  "Telafi reddedilirken hata oluştu",
              );
            } finally {
              setIsProcessing(null);
            }
          },
        },
      ],
    );
  };

  const renderTelafiCard = (ders: TelafiDersDto) => (
    <View
      key={ders.TelafiId}
      className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 mb-4"
    >
      <View className="mb-4">
        <Text className="text-white text-lg font-bold">{ders.UyeAdSoyad}</Text>
        <Text className="text-gray-400 text-sm mt-1">{ders.DersTuru}</Text>
      </View>

      <View className="flex-row items-center mb-4">
        <Ionicons name="close-circle" size={14} color="#EF4444" />
        <Text className="text-gray-400 text-xs ml-2">
          İptal: {ders.IptalTarihi} {ders.IptalSaati}
        </Text>
      </View>

      {ders.YeniTarih && (
        <View className="flex-row items-center mb-4">
          <Ionicons name="calendar" size={14} color="#21BBD5" />
          <Text className="text-[#21BBD5] text-xs ml-2">
            Telafi: {ders.YeniTarih} {ders.YeniSaat}
          </Text>
        </View>
      )}

      <View className="flex-row items-center mb-4">
        <Ionicons name="hourglass-outline" size={14} color="#9CA3AF" />
        <Text className="text-gray-400 text-xs ml-2">
          Son Kullanım: {ders.SonKullanimTarihi}
        </Text>
      </View>

      {ders.YeniTarih && !ders.KullanildiMi && (
        <View className="flex-row gap-3">
          <TouchableOpacity
            className="flex-1 bg-gray-600/30 border border-gray-500/50 py-3 rounded-xl"
            disabled={isProcessing === ders.TelafiId}
            onPress={() => handleReject(ders.TelafiId)}
          >
            <Text className="text-gray-300 text-center font-semibold">
              Reddet
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 bg-[#21BBD5] py-3 rounded-xl"
            disabled={isProcessing === ders.TelafiId}
            onPress={() => handleApprove(ders.TelafiId)}
          >
            <Text className="text-white text-center font-semibold">Onayla</Text>
          </TouchableOpacity>
        </View>
      )}

      {!ders.YeniTarih && !ders.KullanildiMi && (
        <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-3">
          <View className="flex-row items-center">
            <Ionicons name="information-circle" size={16} color="#21BBD5" />
            <Text className="text-gray-300 text-xs ml-2 flex-1">
              Üye henüz telafi tarihi seçmedi
            </Text>
          </View>
        </View>
      )}

      {ders.KullanildiMi && (
        <View className="bg-green-500/10 border border-green-500/30 rounded-xl p-3">
          <View className="flex-row items-center">
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text className="text-green-300 text-xs ml-2">
              Telafi dersi tamamlandı
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Telafi Dersleri"
        showBackButton={true}
        showMenuButton={false}
      />

      <View className="px-6 pt-4 pb-2">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            className={`mr-3 px-5 py-3 rounded-xl border ${
              activeTab === "bekleyen"
                ? "bg-[#21BBD5] border-[#21BBD5]"
                : "bg-transparent border-gray-600"
            }`}
            onPress={() => setActiveTab("bekleyen")}
          >
            <Text
              className={`text-sm font-medium ${activeTab === "bekleyen" ? "text-white" : "text-gray-400"}`}
            >
              Bekleyen
            </Text>
            <Text
              className={`text-xs text-center mt-1 ${activeTab === "bekleyen" ? "text-blue-100" : "text-gray-500"}`}
            >
              {bekleyenler.length}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`mr-3 px-5 py-3 rounded-xl border ${
              activeTab === "planlanan"
                ? "bg-[#21BBD5] border-[#21BBD5]"
                : "bg-transparent border-gray-600"
            }`}
            onPress={() => setActiveTab("planlanan")}
          >
            <Text
              className={`text-sm font-medium ${activeTab === "planlanan" ? "text-white" : "text-gray-400"}`}
            >
              Planlandı
            </Text>
            <Text
              className={`text-xs text-center mt-1 ${activeTab === "planlanan" ? "text-blue-100" : "text-gray-500"}`}
            >
              {planlananlar.length}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`mr-3 px-5 py-3 rounded-xl border ${
              activeTab === "onaylandi"
                ? "bg-[#21BBD5] border-[#21BBD5]"
                : "bg-transparent border-gray-600"
            }`}
            onPress={() => setActiveTab("onaylandi")}
          >
            <Text
              className={`text-sm font-medium ${activeTab === "onaylandi" ? "text-white" : "text-gray-400"}`}
            >
              Onaylandı
            </Text>
            <Text
              className={`text-xs text-center mt-1 ${activeTab === "onaylandi" ? "text-blue-100" : "text-gray-500"}`}
            >
              {onaylandilan.length}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`px-5 py-3 rounded-xl border ${
              activeTab === "tamamlanan"
                ? "bg-[#21BBD5] border-[#21BBD5]"
                : "bg-transparent border-gray-600"
            }`}
            onPress={() => setActiveTab("tamamlanan")}
          >
            <Text
              className={`text-sm font-medium ${activeTab === "tamamlanan" ? "text-white" : "text-gray-400"}`}
            >
              Tamamlanan
            </Text>
            <Text
              className={`text-xs text-center mt-1 ${activeTab === "tamamlanan" ? "text-blue-100" : "text-gray-500"}`}
            >
              {tamamlananlar.filter((t) => t.KullanildiMi).length}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        className="flex-1 px-6 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#21BBD5"
          />
        }
      >
        {telafiDersleri.length > 0 ? (
          <View>
            <Text className="text-gray-400 text-sm mb-4">
              {activeTab === "bekleyen" && "Telafi tarihi bekleyen dersler"}
              {activeTab === "planlanan" && "Onay bekleyen telafi dersleri"}
              {activeTab === "onaylandi" && "Onaylanmış telafi dersleri"}
              {activeTab === "tamamlanan" && "Tamamlanan telafi dersleri"} (
              {telafiDersleri.length})
            </Text>
            {telafiDersleri.map(renderTelafiCard)}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="calendar-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-6 mb-3 text-center">
              {activeTab === "bekleyen" && "Bekleyen telafi dersi yok"}
              {activeTab === "planlanan" && "Planlanmış telafi dersi yok"}
              {activeTab === "onaylandi" && "Onaylanmış telafi dersi yok"}
              {activeTab === "tamamlanan" && "Tamamlanan telafi dersi yok"}
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8 leading-6">
              {activeTab === "bekleyen" &&
                "Üyelerinizin telafi hakkı olan dersleri burada görüntülenecek."}
              {activeTab === "planlanan" &&
                "Üyelerin seçtiği telafi tarihleri onayınızı bekleyecek."}
              {activeTab === "onaylandi" &&
                "Onaylı telafi dersleri henüz yapılmadı."}
              {activeTab === "tamamlanan" &&
                "Tamamlanan telafi dersleri burada listelenecek."}
            </Text>
          </View>
        )}

        <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-5 mt-4">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={24} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] font-semibold mb-2">
                Telafi Dersleri Hakkında
              </Text>
              <Text className="text-gray-300 text-sm leading-6">
                İzin veya hastalık nedeniyle iptal edilen dersler için üyelere
                telafi hakkı tanınır. Üyeler uygun bir tarih seçtikten sonra
                sizin onayınıza sunulur.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="home" />
    </View>
  );
}
