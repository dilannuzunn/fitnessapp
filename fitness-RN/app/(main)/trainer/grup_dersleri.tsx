import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* ================= TYPES ================= */

interface ApiGrupDers {
  GrupDersId: number;
  DersIsmi: string | null;
  Tarih: string;
  MaxKatilimci: number;
  Aciklama: string | null;
  KatilimTarihi: string;
  DersGunleri: {
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
  }[];
}

interface GroupClass {
  id: string;
  name: string;
  time: string;
  date: string;
  capacity: number;
  currentStudents: number;
  description: string;
  participants: string[];
}

/* ================= API ================= */

const API_BASE_URL = "http://10.0.2.2:5000";
const API_URL = `${API_BASE_URL}/api/antrenor/GrupDers/grup-ders/antrenor`;

// Katılımcıları çekme fonksiyonu
const fetchKatilimcilar = async (dersId: string) => {
  try {
    const authToken = await AsyncStorage.getItem("authToken");
    if (!authToken) throw new Error("Token bulunamadı");

    const response = await fetch(
      `${API_BASE_URL}/api/antrenor/GrupDers/${dersId}/son-5-katilimci`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.map((k: any) => `${k.ad} ${k.soyad}`) || [];
  } catch (error) {
    console.error("Katılımcılar çekilemedi:", error);
    return [];
  }
};

// Katılımcı sayısını çekme fonksiyonu
const fetchKatilimciSayisi = async (dersId: string): Promise<number> => {
  try {
    const authToken = await AsyncStorage.getItem("authToken");
    if (!authToken) return 0;

    const response = await fetch(
      `${API_BASE_URL}/api/antrenor/GrupDers/${dersId}/son-5-katilimci`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    if (!response.ok) return 0;

    const data = await response.json();
    return data.length || 0; // Son 5 katılımcı sayısı (gerçek sayı daha fazla olabilir)
  } catch (error) {
    console.error("Katılımcı sayısı çekilemedi:", error);
    return 0;
  }
};

/* ================= ACCORDION COMPONENT ================= */

const AccordionItem = ({
  item,
  isExpanded,
  onToggle,
}: {
  item: GroupClass;
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const [animation] = useState(new Animated.Value(0));
  const [participants, setParticipants] = useState<string[]>([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  React.useEffect(() => {
    Animated.timing(animation, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();

    // Expand olduğunda katılımcıları yükle
    if (isExpanded && participants.length === 0 && !loadingParticipants) {
      setLoadingParticipants(true);
      fetchKatilimcilar(item.id).then((katilimcilar) => {
        setParticipants(katilimcilar);
        setLoadingParticipants(false);
      });
    }
  }, [isExpanded]);

  const heightInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.max(participants.length * 50 + 80, 120)], // Dinamik yükseklik
  });

  const rotateInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View className="bg-[#3A3D4A] rounded-2xl mb-4 overflow-hidden">
      <TouchableOpacity
        onPress={onToggle}
        className="p-5 flex-row justify-between items-center"
      >
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <Text className="text-white text-lg font-bold mr-3">
              {item.name}
            </Text>
            <View className="px-2 py-1 rounded-xl bg-green-500/20">
              <Text className="text-xs font-semibold text-green-500">
                {item.currentStudents}/{item.capacity}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center mb-3">
            <Ionicons name="calendar" size={16} color="#21BBD5" />
            <Text className="text-gray-400 text-sm ml-2">{item.date}</Text>
          </View>
          <View className="flex-row items-center mb-2">
            <Ionicons name="time" size={16} color="#21BBD5" />
            <Text className="text-gray-400 text-sm ml-2">{item.time}</Text>
          </View>
          <Text className="text-gray-300 text-xs">{item.description}</Text>
        </View>
        <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
          <Ionicons name="chevron-down" size={24} color="#9CA3AF" />
        </Animated.View>
      </TouchableOpacity>

      <Animated.View style={{ height: heightInterpolate, overflow: "hidden" }}>
        <View className="bg-[#2A2C38] px-5 pt-4 pb-5">
          <View className="flex-row items-center mb-3">
            <Ionicons name="people" size={16} color="#21BBD5" />
            <Text className="text-cyan-400 text-sm font-semibold ml-2">
              Katılan Öğrenciler (Son 5)
            </Text>
          </View>
          {loadingParticipants ? (
            <View className="flex-row items-center justify-center py-4">
              <ActivityIndicator size="small" color="#21BBD5" />
              <Text className="text-gray-400 text-sm ml-2">
                Katılımcılar yükleniyor...
              </Text>
            </View>
          ) : participants.length > 0 ? (
            participants.map((participant, index) => (
              <View
                key={index}
                className={`flex-row items-center py-2 ${
                  index === participants.length - 1
                    ? ""
                    : "border-b border-[#4A5568]"
                }`}
              >
                <View className="w-8 h-8 rounded-2xl bg-purple-500 items-center justify-center mr-3">
                  <Text className="text-white text-xs font-bold">
                    {participant
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </Text>
                </View>
                <Text className="text-gray-300 text-sm">{participant}</Text>
              </View>
            ))
          ) : (
            <Text className="text-gray-500 text-sm">Henüz katılımcı yok</Text>
          )}
        </View>
      </Animated.View>
    </View>
  );
};

/* ================= SCREEN ================= */

export default function GrupDersleriScreen() {
  const [dersler, setDersler] = useState<GroupClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchDersler();
  }, []);

  const fetchDersler = async () => {
    try {
      setLoading(true);

      // Token'i AsyncStorage'dan al
      const authToken = await AsyncStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("Authentication token bulunamadı");
      }

      console.log("🔍 Fetching group classes from:", API_URL);
      const res = await fetch(API_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      });

      console.log("📊 API Response status:", res.status);

      if (!res.ok) {
        const errorText = await res.text();
        console.error("❌ API Error details:", {
          status: res.status,
          statusText: res.statusText,
          url: API_URL,
          errorText: errorText.substring(0, 500),
        });
        throw new Error(`API error: ${res.status} - ${res.statusText}`);
      }

      const json = await res.json();
      console.log("✅ Group classes data received:", json);

      // Backend'den array bekleyelim
      const dataArray: ApiGrupDers[] = Array.isArray(json) ? json : [];

      // İlk önce basic mapping yap, sonra katılımcı sayılarını güncelle
      const basicMapped: GroupClass[] = dataArray.map((d) => ({
        id: String(d.GrupDersId || 0),
        name: d.DersIsmi || "İsimsiz Ders",
        description: d.Aciklama || "Açıklama yok",
        capacity: d.MaxKatilimci || 0,
        currentStudents: 0, // Başlangıçta 0, sonra güncelleyeceğiz
        date: d.Tarih ? new Date(d.Tarih).toLocaleDateString("tr-TR") : "-",
        time:
          d.DersGunleri && d.DersGunleri.length > 0
            ? d.DersGunleri.map((g) => {
                const gun = g.Gun || "-";
                // TimeSpan formatından saat:dakika formatına çevirme
                const bas = g.BaslangicSaati || "00:00:00";
                const bit = g.BitisSaati || "00:00:00";
                // "HH:mm:ss" formatından "HH:mm" formatına
                const baslamaSaati = bas.slice(0, 5);
                const bitisSaati = bit.slice(0, 5);
                return `${gun} ${baslamaSaati}-${bitisSaati}`;
              }).join(", ")
            : "Zaman belirtilmemiş",
        participants: [],
      }));

      // Her ders için katılımcı sayısını paralel olarak çek
      const derslerWithKatilimciSayisi = await Promise.all(
        basicMapped.map(async (ders) => {
          const katilimciSayisi = await fetchKatilimciSayisi(ders.id);
          return {
            ...ders,
            currentStudents: katilimciSayisi,
          };
        })
      );

      console.log(
        "🔄 Mapped data with real participant counts:",
        derslerWithKatilimciSayisi
      );
      setDersler(derslerWithKatilimciSayisi);
    } catch (e) {
      console.error("❌ Grup dersleri alınamadı", e);
      const errorMessage = e instanceof Error ? e.message : "Bilinmeyen hata";
      Alert.alert("Hata", `Grup dersleri alınamadı: ${errorMessage}`);
      setDersler([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#2A2C38] items-center justify-center">
        <ActivityIndicator size="large" color="#21BBD5" />
        <Text className="text-gray-400 mt-4 text-center">
          Grup dersleri yükleniyor...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Grup Dersleri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Stats Cards */}
        <View className="flex-row mx-6 mt-5 mb-5 justify-between">
          <View className="bg-[#3A3D4A] rounded-xl p-4 flex-1 mr-2">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-cyan-400 text-2xl font-bold">
                  {dersler.length}
                </Text>
                <Text className="text-gray-400 text-xs">Aktif Ders</Text>
              </View>
              <Ionicons name="fitness" size={24} color="#21BBD5" />
            </View>
          </View>

          <View className="bg-[#3A3D4A] rounded-xl p-4 flex-1 ml-2">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-green-500 text-2xl font-bold">
                  {dersler.reduce(
                    (total, cls) => total + cls.currentStudents,
                    0
                  )}
                </Text>
                <Text className="text-gray-400 text-xs">Toplam Katılımcı</Text>
              </View>
              <Ionicons name="people" size={24} color="#10B981" />
            </View>
          </View>
        </View>

        {/* Classes List */}
        <View className="mx-6 mb-24">
          <Text className="text-white text-lg font-semibold mb-4">
            Aktif Dersler
          </Text>
          {dersler.length > 0 ? (
            dersler.map((item) => (
              <AccordionItem
                key={item.id}
                item={item}
                isExpanded={expandedItems.has(item.id)}
                onToggle={() => toggleExpanded(item.id)}
              />
            ))
          ) : (
            <View className="bg-[#3A3D4A] rounded-2xl p-8 items-center">
              <Ionicons name="fitness-outline" size={48} color="#9CA3AF" />
              <Text className="text-gray-400 text-lg font-semibold mt-4">
                Henüz grup dersi yok
              </Text>
              <Text className="text-gray-500 text-sm mt-2 text-center">
                Yönetici tarafından grup dersleri eklendiğinde burada görünecek.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="classes" />
    </View>
  );
}
