import React, { useEffect, useState } from "react";
import { View, ScrollView, ActivityIndicator, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* ================= TYPES ================= */

interface ApiGrupDers {
  GrupDersId: number;
  DersIsmi: string | null;
  Tarih: string;
  MaxKatilimci: number;
  Aciklama: string | null;
  CreatedAt: string;
  UpdatedAt: string;
  DersGunleri: {
    Id: number;
    GrupDersId: number;
    Gun: string;
    BaslangicSaati: string; // TimeSpan format
    BitisSaati: string; // TimeSpan format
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

const API_BASE_URL = "http://10.0.2.2:5196";
// Farklı URL'leri deneyelim
const API_URL_1 = `${API_BASE_URL}/api/antrenor/GrupDers/grup-ders`;
const API_URL_2 = `${API_BASE_URL}/api/antrenor/grupdersler/grup-ders`;
const API_URL_3 = `${API_BASE_URL}/api/antrenor/GrupDers/test`;
const HEALTH_URL = `${API_BASE_URL}/api/health`;

const API_URL = API_URL_1; // Ana URL

/* ================= SCREEN ================= */

export default function GrupDersleriScreen() {
  const [dersler, setDersler] = useState<GroupClass[]>([]);
  const [loading, setLoading] = useState(true);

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

      console.log("🔍 Testing API connection...");
      console.log("🔍 Base URL:", API_BASE_URL);
      console.log("🔍 Full URL:", API_URL);

      // Önce health check yapalım
      try {
        console.log("🌡️ Health check:", HEALTH_URL);
        const healthRes = await fetch(HEALTH_URL);
        console.log("🌡️ Health status:", healthRes.status);
      } catch (healthError) {
        console.log("❌ Health check failed:", healthError);
      }

      // Ana API call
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
      console.log("📊 Response OK:", res.ok);
      console.log("📊 Response headers:", res.headers);

      // Eğer başarısızsa alternatif URL'leri dene
      if (!res.ok) {
        console.log("⚠️ Primary URL failed, trying alternatives...");

        // İlk önce hatanın detaylarını alalım
        let errorDetails = "";
        try {
          const errorText = await res.text();
          errorDetails = errorText.substring(0, 500); // İlk 500 karakter
          console.error("❌ Primary API Error details:", {
            status: res.status,
            statusText: res.statusText,
            url: API_URL,
            errorText: errorDetails,
          });
        } catch (parseError) {
          console.error("❌ Error parsing response:", parseError);
        }

        for (let i = 0; i < 3; i++) {
          const altUrl =
            i === 0
              ? API_URL_2
              : i === 1
              ? API_URL_3
              : `${API_BASE_URL}/api/test`;
          console.log(`🔄 Trying alternative ${i + 1}:`, altUrl);

          try {
            const altRes = await fetch(altUrl, {
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${authToken}`,
              },
            });
            console.log(`📊 Alt ${i + 1} status:`, altRes.status);
            if (altRes.ok) {
              console.log(`✅ Alternative ${i + 1} worked!`);
              const altJson = await altRes.json();
              console.log("✅ Alternative data received:", altJson);
              break;
            }
          } catch (altError) {
            console.log(`❌ Alternative ${i + 1} failed:`, altError);
          }
        }

        throw new Error(
          `API error: ${res.status} - ${res.statusText}\nDetails: ${errorDetails}`
        );
      }

      const json = await res.json();
      console.log("✅ Group classes data received:", json);

      // Backend'den array bekleyelim
      const dataArray: ApiGrupDers[] = Array.isArray(json) ? json : [];

      const mapped: GroupClass[] = dataArray.map((d) => ({
        id: String(d.GrupDersId || 0),
        name: d.DersIsmi || "İsimsiz Ders",
        description: d.Aciklama || "Açıklama yok",
        capacity: d.MaxKatilimci || 0,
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
      }));

      console.log("🔄 Mapped data:", mapped);
      setDersler(mapped);
    } catch (e) {
      console.error("❌ Grup dersleri alınamadı", e);
      const errorMessage = e instanceof Error ? e.message : "Bilinmeyen hata";
      Alert.alert("Hata", `Grup dersleri alınamadı: ${errorMessage}`);
      setDersler([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#2A2C38",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color="#21BBD5" />
        <Text style={{ color: "#9CA3AF", marginTop: 16, textAlign: "center" }}>
          Grup dersleri yükleniyor...
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#2A2C38" }}>
      <PageHeader title="Grup Dersleri" showBackButton />

      <ScrollView style={{ paddingHorizontal: 24, marginTop: 16 }}>
        {dersler.length > 0 ? (
          dersler.map((item) => (
            <View
              key={item.id}
              style={{
                backgroundColor: "#3A3D4A",
                borderRadius: 16,
                padding: 20,
                marginBottom: 16,
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 18,
                  fontWeight: "bold",
                  marginBottom: 4,
                }}
              >
                {item.name}
              </Text>

              <Text
                style={{
                  color: "#D1D5DB",
                  fontSize: 14,
                  marginBottom: 4,
                }}
              >
                📅 {item.date}
              </Text>
              <Text
                style={{
                  color: "#D1D5DB",
                  fontSize: 14,
                  marginBottom: 4,
                }}
              >
                ⏰ {item.time}
              </Text>

              <Text
                style={{
                  color: "#9CA3AF",
                  fontSize: 12,
                  marginBottom: 8,
                }}
              >
                {item.description}
              </Text>

              <Text
                style={{
                  color: "#21BBD5",
                  fontSize: 14,
                  fontWeight: "500",
                }}
              >
                👥 Kapasite: {item.capacity}
              </Text>
            </View>
          ))
        ) : (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 60,
            }}
          >
            <Text
              style={{
                color: "#9CA3AF",
                fontSize: 18,
                fontWeight: "600",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              Henüz grup dersi yok
            </Text>
            <Text
              style={{
                color: "#6B7280",
                fontSize: 14,
                textAlign: "center",
              }}
            >
              Grup dersleri eklendiğinde burada görünecek
            </Text>
          </View>
        )}
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="classes" />
    </View>
  );
}
