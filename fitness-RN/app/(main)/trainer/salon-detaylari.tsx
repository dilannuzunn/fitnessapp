import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface SalonOzellik {
  Ad: string;
}

interface Salon {
  salon_id: number;
  ad: string;
  adres: string;
  telefon: string;
  kapasite: number;
  aciklama?: string;
  CalismaSaatiBas?: string;
  CalismaSaatiBit?: string;
  web_sitesi?: string;
  e_posta?: string;
  aktif_uye_sayisi?: number;
  ozellikler: SalonOzellik[];
}

export default function SalonDetaylariScreen() {
  const { role = "trainer" } = useLocalSearchParams<{ role?: string }>();
  const userRole = (role as "admin" | "trainer" | "member") || "trainer";

  const [salonInfo, setSalonInfo] = useState<Salon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSalonInfo();
  }, []);

  const loadSalonInfo = async () => {
    try {
      setLoading(true);
      setError(null);

      const authToken = await AsyncStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("Authentication token bulunamadı");
      }

      const response = await fetch("http://10.0.2.2:5000/api/Salon", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log(
        "🔍 Backend'den gelen salon data:",
        JSON.stringify(data, null, 2)
      );

      if (Array.isArray(data) && data.length > 0) {
        setSalonInfo(data[0]); // İlk salonu al
      } else {
        throw new Error("Salon bilgisi bulunamadı");
      }
    } catch (err: any) {
      console.error("Error loading salon info:", err);
      setError(err.message || "Salon bilgileri yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, "")}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleOpenMap = (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    Linking.openURL(`https://www.google.com/maps/search/${encodedAddress}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#2A2C38" }}>
      <PageHeader
        title="Salon Detayları"
        showBackButton
        showMenuButton={false}
      />

      <ScrollView
        style={{ paddingHorizontal: 24, paddingTop: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {loading && (
          <View style={{ alignItems: "center", paddingVertical: 48 }}>
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text style={{ color: "#9CA3AF", marginTop: 16 }}>
              Yükleniyor...
            </Text>
          </View>
        )}

        {error && (
          <View
            style={{
              backgroundColor: "#7F1D1D",
              borderRadius: 8,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <Text
              style={{ color: "#FCA5A5", textAlign: "center", fontSize: 14 }}
            >
              {error}
            </Text>
            <TouchableOpacity
              style={{
                backgroundColor: "#B91C1C",
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                marginTop: 8,
              }}
              onPress={loadSalonInfo}
            >
              <Text
                style={{
                  color: "white",
                  textAlign: "center",
                  fontSize: 14,
                  fontWeight: "500",
                }}
              >
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && salonInfo && (
          <>
            {/* Salon Name */}
            <View style={{ marginBottom: 32 }}>
              <Text
                style={{
                  color: "#21BBD5",
                  fontSize: 18,
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                {salonInfo.ad}
              </Text>
            </View>

            {/* Contact Section */}
            <View style={{ marginBottom: 24 }}>
              <Text
                style={{
                  color: "white",
                  fontSize: 18,
                  fontWeight: "bold",
                  marginBottom: 16,
                }}
              >
                İletişim Bilgileri
              </Text>

              {/* Phone */}
              <TouchableOpacity
                onPress={() => handleCall(salonInfo.telefon || "")}
                style={{
                  backgroundColor: "#3A4857",
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 12,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Ionicons
                  name="call"
                  size={24}
                  color="#21BBD5"
                  style={{ marginRight: 12 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#9CA3AF", fontSize: 14 }}>
                    Telefon
                  </Text>
                  <Text
                    style={{
                      color: "white",
                      fontSize: 16,
                      fontWeight: "600",
                    }}
                  >
                    {salonInfo.telefon || "Bilgi yok"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
              </TouchableOpacity>

              {/* Email */}
              {salonInfo.e_posta && (
                <TouchableOpacity
                  onPress={() => handleEmail(salonInfo.e_posta || "")}
                  style={{
                    backgroundColor: "#3A4857",
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 12,
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="mail"
                    size={24}
                    color="#21BBD5"
                    style={{ marginRight: 12 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#9CA3AF", fontSize: 14 }}>
                      E-posta
                    </Text>
                    <Text
                      style={{
                        color: "white",
                        fontSize: 16,
                        fontWeight: "600",
                      }}
                    >
                      {salonInfo.e_posta}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
                </TouchableOpacity>
              )}

              {/* Address */}
              <TouchableOpacity
                onPress={() => handleOpenMap(salonInfo.adres || "")}
                style={{
                  backgroundColor: "#3A4857",
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 12,
                  flexDirection: "row",
                  alignItems: "flex-start",
                }}
              >
                <Ionicons
                  name="location"
                  size={24}
                  color="#21BBD5"
                  style={{ marginRight: 12, marginTop: 4 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#9CA3AF", fontSize: 14 }}>Adres</Text>
                  <Text
                    style={{
                      color: "white",
                      fontSize: 16,
                      fontWeight: "600",
                      lineHeight: 20,
                    }}
                  >
                    {salonInfo.adres || "Bilgi yok"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color="#21BBD5"
                  style={{ marginTop: 4 }}
                />
              </TouchableOpacity>

              {/* Website */}
              {salonInfo.web_sitesi && (
                <TouchableOpacity
                  onPress={() => Linking.openURL(salonInfo.web_sitesi!)}
                  style={{
                    backgroundColor: "#3A4857",
                    borderRadius: 12,
                    padding: 16,
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="globe"
                    size={24}
                    color="#21BBD5"
                    style={{ marginRight: 12 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#9CA3AF", fontSize: 14 }}>
                      Web Sitesi
                    </Text>
                    <Text
                      style={{
                        color: "white",
                        fontSize: 16,
                        fontWeight: "600",
                      }}
                    >
                      {salonInfo.web_sitesi}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#21BBD5" />
                </TouchableOpacity>
              )}
            </View>

            {/* Working Hours */}
            {salonInfo.CalismaSaatiBas && salonInfo.CalismaSaatiBit && (
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Çalışma Saatleri
                </Text>

                <View
                  style={{
                    backgroundColor: "#3A4857",
                    borderRadius: 12,
                    padding: 16,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Ionicons name="time" size={24} color="#21BBD5" />
                    <Text
                      style={{
                        color: "white",
                        fontSize: 16,
                        fontWeight: "600",
                        marginLeft: 12,
                      }}
                    >
                      {salonInfo.CalismaSaatiBas} - {salonInfo.CalismaSaatiBit}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Capacity */}
            <View style={{ marginBottom: 24 }}>
              <Text
                style={{
                  color: "white",
                  fontSize: 18,
                  fontWeight: "bold",
                  marginBottom: 16,
                }}
              >
                Kapasite Bilgileri
              </Text>

              <View
                style={{
                  backgroundColor: "#3A4857",
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="people" size={24} color="#21BBD5" />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={{ color: "#9CA3AF", fontSize: 14 }}>
                      Toplam Kapasite
                    </Text>
                    <Text
                      style={{
                        color: "white",
                        fontSize: 16,
                        fontWeight: "600",
                      }}
                    >
                      {salonInfo.kapasite} kişi
                    </Text>
                  </View>
                </View>
                {salonInfo.aktif_uye_sayisi !== undefined && (
                  <View
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTopWidth: 1,
                      borderTopColor: "#4B5563",
                    }}
                  >
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Ionicons name="person-add" size={24} color="#10B981" />
                      <View style={{ marginLeft: 12 }}>
                        <Text style={{ color: "#9CA3AF", fontSize: 14 }}>
                          Aktif Üye Sayısı
                        </Text>
                        <Text
                          style={{
                            color: "#10B981",
                            fontSize: 16,
                            fontWeight: "600",
                          }}
                        >
                          {salonInfo.aktif_uye_sayisi} kişi
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </View>

            {/* Features */}
            {salonInfo.ozellikler && salonInfo.ozellikler.length > 0 && (
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Özellikler
                </Text>

                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {salonInfo.ozellikler.map((feature, index) => (
                    <View
                      key={index}
                      style={{
                        backgroundColor: "#3A4857",
                        borderRadius: 20,
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color="#21BBD5"
                      />
                      <Text
                        style={{
                          color: "white",
                          fontSize: 14,
                          marginLeft: 8,
                        }}
                      >
                        {feature.Ad}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Description */}
            {salonInfo.aciklama && (
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Salon Hakkında
                </Text>

                <View
                  style={{
                    backgroundColor: "#3A4857",
                    borderRadius: 16,
                    padding: 24,
                  }}
                >
                  <Text
                    style={{
                      color: "#D1D5DB",
                      fontSize: 14,
                      lineHeight: 24,
                    }}
                  >
                    {salonInfo.aciklama}
                  </Text>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <RoleBasedBottomNav role={userRole} activeTab="home" />
    </View>
  );
}
