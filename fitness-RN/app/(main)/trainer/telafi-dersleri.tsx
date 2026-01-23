import React, { useState, useCallback } from "react";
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

interface TelafiDers {
  id: number;
  uyeId: number;
  uyeAdi: string;
  uyeSoyadi: string;
  dersId: number;
  dersTuru: "ozel" | "grup" | "bilinmiyor";
  iptalEdilenTarih: string;
  iptalEdilenSaat: string;
  iptalSebebi: string;
  telafiTarihi: string | null;
  telafiSaati: string | null;
  sonKullanimTarihi: string;
  kullanildiMi: boolean;
  olusturmaTarihi: string;
}

// Mock veriler
const mockTelafiDersleri: TelafiDers[] = [
  {
    id: 1,
    uyeId: 101,
    uyeAdi: "Mehmet",
    uyeSoyadi: "Yılmaz",
    dersId: 1001,
    dersTuru: "ozel",
    iptalEdilenTarih: "21 Ocak 2026",
    iptalEdilenSaat: "16:00 - 17:00",
    iptalSebebi: "Antrenör izinli",
    telafiTarihi: "28 Ocak 2026",
    telafiSaati: "14:00 - 15:00",
    sonKullanimTarihi: "28 Şubat 2026",
    kullanildiMi: false,
    olusturmaTarihi: "2026-01-22",
  },
  {
    id: 2,
    uyeId: 102,
    uyeAdi: "Ayşe",
    uyeSoyadi: "Demir",
    dersId: 1002,
    dersTuru: "grup",
    iptalEdilenTarih: "22 Ocak 2026",
    iptalEdilenSaat: "10:00 - 11:00",
    iptalSebebi: "Hoca hastalandı",
    telafiTarihi: null,
    telafiSaati: null,
    sonKullanimTarihi: "22 Şubat 2026",
    kullanildiMi: false,
    olusturmaTarihi: "2026-01-22",
  },
  {
    id: 3,
    uyeId: 103,
    uyeAdi: "Ali",
    uyeSoyadi: "Kaya",
    dersId: 1003,
    dersTuru: "ozel",
    iptalEdilenTarih: "18 Ocak 2026",
    iptalEdilenSaat: "09:00 - 10:00",
    iptalSebebi: "Antrenör izinli",
    telafiTarihi: "20 Ocak 2026",
    telafiSaati: "11:00 - 12:00",
    sonKullanimTarihi: "18 Şubat 2026",
    kullanildiMi: true,
    olusturmaTarihi: "2026-01-18",
  },
  {
    id: 4,
    uyeId: 104,
    uyeAdi: "Fatma",
    uyeSoyadi: "Çelik",
    dersId: 1004,
    dersTuru: "grup",
    iptalEdilenTarih: "19 Ocak 2026",
    iptalEdilenSaat: "14:00 - 15:00",
    iptalSebebi: "Ders iptal edildi",
    telafiTarihi: "25 Ocak 2026",
    telafiSaati: "16:00 - 17:00",
    sonKullanimTarihi: "19 Şubat 2026",
    kullanildiMi: true,
    olusturmaTarihi: "2026-01-19",
  },
  {
    id: 5,
    uyeId: 105,
    uyeAdi: "Zeynep",
    uyeSoyadi: "Öztürk",
    dersId: 1005,
    dersTuru: "ozel",
    iptalEdilenTarih: "20 Ocak 2026",
    iptalEdilenSaat: "11:00 - 12:00",
    iptalSebebi: "Salon bakımda",
    telafiTarihi: null,
    telafiSaati: null,
    sonKullanimTarihi: "20 Şubat 2026",
    kullanildiMi: false,
    olusturmaTarihi: "2026-01-20",
  },
  {
    id: 6,
    uyeId: 106,
    uyeAdi: "Can",
    uyeSoyadi: "Arslan",
    dersId: 1006,
    dersTuru: "grup",
    iptalEdilenTarih: "15 Ocak 2026",
    iptalEdilenSaat: "18:00 - 19:00",
    iptalSebebi: "Antrenör izinli",
    telafiTarihi: "22 Ocak 2026",
    telafiSaati: "17:00 - 18:00",
    sonKullanimTarihi: "15 Şubat 2026",
    kullanildiMi: true,
    olusturmaTarihi: "2026-01-15",
  },
];

export default function TelafiDersleriScreen() {
  const [activeTab, setActiveTab] = useState<
    "bekleyen" | "planlanan" | "tamamlanan"
  >("bekleyen");
  const [telafiDersleri, setTelafiDersleri] =
    useState<TelafiDers[]>(mockTelafiDersleri);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Mock refresh - sadece simülasyon
    setTimeout(() => {
      setTelafiDersleri(mockTelafiDersleri);
      setRefreshing(false);
    }, 1000);
  }, []);

  // Filtreleme
  const filteredDersleri = telafiDersleri.filter((ders) => {
    if (activeTab === "bekleyen") {
      return !ders.kullanildiMi && !ders.telafiTarihi;
    } else if (activeTab === "planlanan") {
      return !ders.kullanildiMi && ders.telafiTarihi;
    } else {
      return ders.kullanildiMi;
    }
  });

  const getStatusColor = (ders: TelafiDers) => {
    if (ders.kullanildiMi) return "#4ECDC4"; // Teal - Tamamlandı
    if (ders.telafiTarihi) return "#21BBD5"; // Cyan - Planlandı
    return "#9CA3AF"; // Gray - Bekliyor
  };

  const getStatusText = (ders: TelafiDers) => {
    if (ders.kullanildiMi) return "Tamamlandı";
    if (ders.telafiTarihi) return "Planlandı";
    return "Telafi Bekliyor";
  };

  // Ders türü için renk ve ikon
  const getDersTuruInfo = (dersTuru: string) => {
    if (dersTuru === "ozel") {
      return {
        label: "Özel Ders",
        color: "#21BBD5",
        bgColor: "bg-[#21BBD5]/20",
        borderColor: "border-[#21BBD5]/30",
        icon: "person" as const,
      };
    } else if (dersTuru === "grup") {
      return {
        label: "Grup Dersi",
        color: "#4ECDC4",
        bgColor: "bg-[#4ECDC4]/20",
        borderColor: "border-[#4ECDC4]/30",
        icon: "people" as const,
      };
    }
    return {
      label: "Bilinmiyor",
      color: "#9CA3AF",
      bgColor: "bg-gray-500/20",
      borderColor: "border-gray-500/30",
      icon: "help-circle" as const,
    };
  };

  const handleApprove = (dersId: number) => {
    Alert.alert(
      "Telafi Onayı",
      "Bu telafi dersini onaylamak istiyor musunuz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Onayla",
          onPress: () => {
            // Mock onay işlemi
            setTelafiDersleri((prev) =>
              prev.map((ders) =>
                ders.id === dersId ? { ...ders, kullanildiMi: true } : ders,
              ),
            );
            Alert.alert("Başarılı", "Telafi dersi onaylandı.");
          },
        },
      ],
    );
  };

  const handleReject = (dersId: number) => {
    Alert.alert(
      "Telafi Reddi",
      "Bu telafi talebini reddetmek istiyor musunuz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Reddet",
          style: "destructive",
          onPress: () => {
            // Mock red işlemi
            setTelafiDersleri((prev) =>
              prev.filter((ders) => ders.id !== dersId),
            );
            Alert.alert("Başarılı", "Telafi talebi reddedildi.");
          },
        },
      ],
    );
  };

  const renderTelafiCard = (ders: TelafiDers) => {
    const dersTuruInfo = getDersTuruInfo(ders.dersTuru);

    return (
      <View key={ders.id} className="bg-[#3A4857] rounded-2xl p-5 mb-4">
        {/* Header */}
        <View className="flex-row items-start justify-between mb-4">
          <View className="flex-1">
            <Text className="text-white text-lg font-bold">
              {ders.uyeAdi} {ders.uyeSoyadi}
            </Text>
            <View className="flex-row items-center mt-1">
              <Ionicons name="alert-circle" size={14} color="#9CA3AF" />
              <Text className="text-gray-400 text-xs ml-1">
                {ders.iptalSebebi}
              </Text>
            </View>
          </View>
          <View
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: `${getStatusColor(ders)}20` }}
          >
            <Text
              className="text-xs font-bold"
              style={{ color: getStatusColor(ders) }}
            >
              {getStatusText(ders)}
            </Text>
          </View>
        </View>

        {/* Ders Türü Badge */}
        <View
          className={`${dersTuruInfo.bgColor} border ${dersTuruInfo.borderColor} rounded-xl p-3 mb-3 flex-row items-center`}
        >
          <Ionicons
            name={dersTuruInfo.icon}
            size={18}
            color={dersTuruInfo.color}
          />
          <Text
            className="text-sm font-semibold ml-2"
            style={{ color: dersTuruInfo.color }}
          >
            {dersTuruInfo.label}
          </Text>
        </View>

        {/* İptal Edilen Ders Bilgisi */}
        <View className="bg-[#2A2C38] border border-gray-600/50 rounded-xl p-3 mb-3">
          <Text className="text-gray-400 text-xs font-semibold mb-2">
            İptal Edilen Ders
          </Text>
          <View className="flex-row items-center">
            <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
            <Text className="text-gray-300 text-sm ml-2">
              {ders.iptalEdilenTarih}
            </Text>
          </View>
          <View className="flex-row items-center mt-1">
            <Ionicons name="time-outline" size={14} color="#9CA3AF" />
            <Text className="text-gray-300 text-sm ml-2">
              {ders.iptalEdilenSaat}
            </Text>
          </View>
        </View>

        {/* Telafi Tarihi (varsa) */}
        {ders.telafiTarihi && (
          <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-3 mb-3">
            <Text className="text-[#21BBD5] text-xs font-semibold mb-2">
              Planlanan Telafi
            </Text>
            <View className="flex-row items-center">
              <Ionicons name="calendar-outline" size={14} color="#21BBD5" />
              <Text className="text-gray-300 text-sm ml-2">
                {ders.telafiTarihi}
              </Text>
            </View>
            <View className="flex-row items-center mt-1">
              <Ionicons name="time-outline" size={14} color="#21BBD5" />
              <Text className="text-gray-300 text-sm ml-2">
                {ders.telafiSaati}
              </Text>
            </View>
          </View>
        )}

        {/* Son Kullanım Tarihi */}
        <View className="flex-row items-center mb-4">
          <Ionicons name="hourglass-outline" size={14} color="#9CA3AF" />
          <Text className="text-gray-400 text-xs ml-2">
            Son Kullanım: {ders.sonKullanimTarihi}
          </Text>
        </View>

        {/* Aksiyon Butonları - Sadece planlanmış ve kullanılmamış olanlar için */}
        {ders.telafiTarihi && !ders.kullanildiMi && (
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-gray-600/30 border border-gray-500/50 py-3 rounded-xl"
              onPress={() => handleReject(ders.id)}
            >
              <Text className="text-gray-300 text-center font-semibold">
                Reddet
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-[#21BBD5] py-3 rounded-xl"
              onPress={() => handleApprove(ders.id)}
            >
              <Text className="text-white text-center font-semibold">
                Onayla
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Bekleyen için bilgi */}
        {!ders.telafiTarihi && !ders.kullanildiMi && (
          <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-3">
            <View className="flex-row items-center">
              <Ionicons name="information-circle" size={16} color="#21BBD5" />
              <Text className="text-gray-300 text-xs ml-2 flex-1">
                Üye henüz telafi tarihi seçmedi
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Telafi Dersleri"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Tab Bar */}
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
              className={`text-sm font-medium ${
                activeTab === "bekleyen" ? "text-white" : "text-gray-400"
              }`}
            >
              Bekleyen
            </Text>
            <Text
              className={`text-xs text-center mt-1 ${
                activeTab === "bekleyen" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {
                telafiDersleri.filter((d) => !d.kullanildiMi && !d.telafiTarihi)
                  .length
              }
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
              className={`text-sm font-medium ${
                activeTab === "planlanan" ? "text-white" : "text-gray-400"
              }`}
            >
              Planlandı
            </Text>
            <Text
              className={`text-xs text-center mt-1 ${
                activeTab === "planlanan" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {
                telafiDersleri.filter((d) => !d.kullanildiMi && d.telafiTarihi)
                  .length
              }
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
              className={`text-sm font-medium ${
                activeTab === "tamamlanan" ? "text-white" : "text-gray-400"
              }`}
            >
              Tamamlanan
            </Text>
            <Text
              className={`text-xs text-center mt-1 ${
                activeTab === "tamamlanan" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {telafiDersleri.filter((d) => d.kullanildiMi).length}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Content */}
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
        {filteredDersleri.length > 0 ? (
          <View>
            <Text className="text-gray-400 text-sm mb-4">
              {activeTab === "bekleyen" && "Telafi tarihi bekleyen dersler"}
              {activeTab === "planlanan" && "Onay bekleyen telafi dersleri"}
              {activeTab === "tamamlanan" && "Tamamlanan telafi dersleri"} (
              {filteredDersleri.length})
            </Text>
            {filteredDersleri.map(renderTelafiCard)}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="calendar-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-6 mb-3 text-center">
              {activeTab === "bekleyen" && "Bekleyen telafi dersi yok"}
              {activeTab === "planlanan" && "Planlanmış telafi dersi yok"}
              {activeTab === "tamamlanan" && "Tamamlanan telafi dersi yok"}
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8 leading-6">
              {activeTab === "bekleyen" &&
                "Üyelerinizin telafi hakkı olan dersleri burada görüntülenecek."}
              {activeTab === "planlanan" &&
                "Üyelerin seçtiği telafi tarihleri onayınızı bekleyecek."}
              {activeTab === "tamamlanan" &&
                "Tamamlanan telafi dersleri burada listelenecek."}
            </Text>
          </View>
        )}

        {/* Bilgi Kartı */}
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
