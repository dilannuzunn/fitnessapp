import React, { useEffect, useState } from "react";
import { View, ScrollView, ActivityIndicator, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";

/* ================= TYPES ================= */

interface ApiGrupDers {
  GrupDersId: number;
  DersIsmi: string | null;
  Tarih: string;
  Saat: string;
  MaxKatilimci: number;
  Aciklama: string | null;
  DersGunleri: {
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
  }[];
}

interface GroupClass {
  id: string;
  name: string;
  description: string;
  capacity: number;
  date: string;
  time: string;
}

/* ================= API ================= */

const API_URL = "http://10.0.2.2:5196/api/admin/GrupDers/11";

/* ================= SCREEN ================= */

export default function GrupDersleriScreen() {
  const [dersler, setDersler] = useState<GroupClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDersler();
  }, []);

  const fetchDersler = async () => {
    try {
      const res = await fetch(API_URL);

      if (!res.ok) {
        throw new Error("API error: " + res.status);
      }

      const json = await res.json();

      const dataArray: ApiGrupDers[] = Array.isArray(json) ? json : [json];

      const mapped: GroupClass[] = dataArray.map((d) => ({
        id: d.GrupDersId.toString(),
        name: d.DersIsmi ?? "İsimsiz Ders",
        description: d.Aciklama ?? "-",
        capacity: d.MaxKatilimci,
        date:
          d.Tarih && !d.Tarih.startsWith("0001") ? d.Tarih.split("T")[0] : "-",
        time:
          d.DersGunleri && d.DersGunleri.length > 0
            ? d.DersGunleri.map((g) => {
                const bas = g.BaslangicSaati
                  ? g.BaslangicSaati.slice(0, 5)
                  : "-";
                const bit = g.BitisSaati ? g.BitisSaati.slice(0, 5) : "-";
                const gun = g.Gun ?? "-";
                return `${gun} ${bas}-${bit}`;
              }).join(", ")
            : d.Saat?.slice(0, 5) ?? "-",
      }));

      setDersler(mapped);
    } catch (e) {
      console.error("❌ Grup dersleri alınamadı", e);
      Alert.alert("Hata", "Grup dersleri alınamadı");
      setDersler([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#2A2C38] items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Grup Dersleri" showBackButton />

      <ScrollView className="px-6 mt-4">
        {dersler.map((item) => (
          <View key={item.id} className="bg-[#3A3D4A] rounded-2xl p-5 mb-4">
            <Text className="text-white text-lg font-bold mb-1">
              {item.name}
            </Text>

            <Text className="text-gray-300 text-sm mb-1">📅 {item.date}</Text>
            <Text className="text-gray-300 text-sm mb-1">⏰ {item.time}</Text>

            <Text className="text-gray-400 text-xs mb-2">
              {item.description}
            </Text>

            <Text className="text-cyan-400 text-sm">
              👥 Kapasite: {item.capacity}
            </Text>
          </View>
        ))}
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="grup_dersleri" />
    </View>
  );
}
