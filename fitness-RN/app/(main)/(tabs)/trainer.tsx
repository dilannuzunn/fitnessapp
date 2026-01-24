// app/(main)/(tabs)/trainer.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Image,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import MenuCard from "@/components/MenuCard";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiClient } from "../../../services/apiClient";
import { useCallback } from "react";

// API_BASE_URL kaldırıldı, apiClient kullanılacak
import { useAuthStore } from "@/store/authStore";
import { trainerNotificationService } from "@/services/trainer/trainerNotificationService";
import { gymActivityService } from "@/services/member/gymActivityService";

export default function TrainerScreen() {
  const { clearAuth } = useAuthStore();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [femaleCount, setFemaleCount] = useState(0);
  const [maleCount, setMaleCount] = useState(0);
  const [capacity, setCapacity] = useState(100);

  const [userInfo, setUserInfo] = useState({
    name: "", // boş başlatıyoruz, API'den alacağız
    role: "Antrenör",
    height: "",
    weight: "",
    age: "",
    profileImage: null as string | null, // profil resmi ekliyoruz
    email: "",
    phone: "",
    gender: "", // cinsiyet bilgisi ekliyoruz
    uzmanliklar: [] as string[], // uzmanlik bilgileri ekliyoruz
  });

  const fetchTrainer = useCallback(async () => {
    try {
      setIsLoading(true);

      // Doğru token key'ini kullan
      const token = await AsyncStorage.getItem("authToken");

      // Giriş yapan kullanıcının ID'sini al
      const userStr = await AsyncStorage.getItem("authUser");
      const user = userStr ? JSON.parse(userStr) : null;
      const userId = user?.kullanici_id || "33"; // fallback - test antrenör ID'si

      console.log("🔐 Token:", token);
      console.log("👤 User ID:", userId);

      // Trainer bilgilerini ve bildirim sayısını paralel olarak getir
      const [data, notificationCount] = await Promise.all([
        apiClient.get<any>(`/admin/antrenor/${userId}`),
        trainerNotificationService.getUnreadCount(),
      ]);

      console.log("✅ Trainer data received:", data);
      console.log("🔔 Unread notifications:", notificationCount);

      setUnreadCount(notificationCount);

      // Kullanıcı bilgilerini güncelle
      setUserInfo((prev) => ({
        ...prev,
        name: `${data.Ad || ""} ${data.Soyad || ""}`.trim() || "Antrenör",
        email: data.Email || "",
        phone: data.Telefon || "",
        profileImage: data.Fotograf || null,
        gender: data.Cinsiyet === "erkek" ? "Erkek" : "Kadın", // Backend'den cinsiyet bilgisi
        uzmanliklar: data.AntrenorBilgi?.Uzmanliklar || [], // Backend'den uzmanlik bilgileri
        // Backend'den boy/kilo/yaş bilgisi gelmiyor, varsayılan değerler korunuyor
      }));
    } catch (err) {
      console.error("❌ Fetch trainer error:", err);
      // Hata durumunda default değerler kalacak
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadGymActivity = async () => {
    try {
      const data = await gymActivityService.getCurrentlyInGym();
      setFemaleCount(data.kadinSayisi);
      setMaleCount(data.erkekSayisi);
      setCapacity(data.kapasite);
    } catch (error) {
      console.error("Error loading gym activity:", error);
    }
  };

  // Sayfa ilk yüklendiğinde çalışsın
  useEffect(() => {
    fetchTrainer();
    loadGymActivity();
  }, [fetchTrainer]);

  // Cinsiyet ikonunu belirle
  const getGenderImage = (gender: string) =>
    gender?.toLowerCase().includes("kadın")
      ? require("@/assets/images/woman.png")
      : require("@/assets/images/man.png");

  // Sayfa her focus olduğunda (geri dönüldüğünde) çalışsın
  useFocusEffect(
    useCallback(() => {
      console.log("🔄 Trainer screen focused, refreshing data...");
      fetchTrainer();
      loadGymActivity();
    }, [fetchTrainer]),
  );

  const menuItems = [
    { title: "Salon\nDetayları", icon: "card-outline" },
    { title: "Antrenman Takibi", icon: "fitness-outline" },
    { title: "Hazır Programlar", icon: "calendar-outline" },
    { title: "Grup Dersleri", icon: "people-circle-outline" },
    { title: "Özel Dersler", icon: "person-outline" },
    { title: "Telafi Dersleri", icon: "refresh-outline" },
    { title: "MyQR", icon: "qr-code-outline" },
  ];

  const handleTabPress = (title: string) => {
    console.log("Navigating to:", title);
    try {
      switch (title) {
        case "Salon\nDetayları":
          router.push("/(main)/trainer/salon-detaylari");
          break;
        case "Antrenman Takibi":
          router.push("/(main)/trainer/antrenman-takibi");
          break;
        case "Hazır Programlar":
          router.push("/(main)/trainer/hazir-programlar");
          break;
        case "Grup Dersleri":
          router.push("/(main)/trainer/grup_dersleri");
          break;
        case "Özel Dersler":
          router.push("/(main)/trainer/ozel-dersler");
          break;
        case "MyQR":
          router.push("/(main)/trainer/qr-kod");
          break;
        case "Telafi Dersleri":
          router.push("/(main)/trainer/telafi-dersleri");
          break;
        case "Özel Ders Detay":
          router.push("/(main)/trainer/ozel-ders-detay");
          break;
        default:
          console.log("Tab pressed:", title);
      }
    } catch (error) {
      console.error("Navigation error:", error);
    }
  };

  // Kaydetme fonksiyonu
  const handleSave = () => {
    console.log("Profil güncellendi:", userInfo);
    setIsEditModalVisible(false);
  };

  const handleLogout = async () => {
    await clearAuth();
    router.replace("/(auth)/otp");
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Antrenör Paneli"
        showBackButton={false}
        showMenuButton={false}
        rightContent={
          <View className="flex-row items-center gap-4 -ml-10">
            <TouchableOpacity
              onPress={() => router.push("/(main)/trainer/bildirimler_hoca")}
              className="relative"
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={24} color="white" />
              {unreadCount > 0 && (
                <View className="absolute -top-2 -right-2 bg-red-500 rounded-full items-center justify-center px-1.5 py-0.5 min-w-5 h-5">
                  <Text className="text-white text-xs font-bold">
                    {unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleLogout}>
              <Text className="text-[#21BBD5] font-semibold text-base ">
                Çıkış
              </Text>
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Aktif Üye Sayısı */}
        <View className="mx-6 mt-6">
          <View className="bg-[#3A3D4A] rounded-xl p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-white text-md font-semibold">
                <Ionicons name="person" size={20} color="#ffffffff" />
                Salon Doluluk Oranı
              </Text>

              <View className="flex-row items-center gap-4">
                {/* Kadın */}
                <View className="items-center">
                  <View className="flex-row items-center mb-1">
                    <Ionicons name="female" size={20} color="#21BBD5" />
                    <Text className="px-1 text-white text-lg font-semibold">
                      {femaleCount}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-sm font-medium">
                    %
                    {capacity > 0
                      ? Math.round((femaleCount / capacity) * 100)
                      : 0}
                  </Text>
                </View>

                {/* Erkek */}
                <View className="items-center">
                  <View className="flex-row items-center mb-1">
                    <Ionicons name="male" size={20} color="#21BBD5" />
                    <Text className="px-1 text-white text-lg font-semibold">
                      {maleCount}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-sm font-medium">
                    %
                    {capacity > 0
                      ? Math.round((maleCount / capacity) * 100)
                      : 0}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Kullanıcı Profil Kartı */}
        <View className="mx-6 mt-6 mb-8">
          <View className="bg-[#3A3D4A] rounded-2xl p-6 flex-row items-center">
            {/* Avatar */}
            <View className="w-16 h-16 rounded-full mr-4 overflow-hidden border-2 border-[#21BBD5]">
              <Image
                source={
                  userInfo.profileImage
                    ? { uri: userInfo.profileImage }
                    : getGenderImage(userInfo.gender)
                }
                className="w-full h-full"
                resizeMode="cover"
              />
            </View>

            {/* Kullanıcı Bilgileri */}
            <View className="flex-1">
              <Text className="text-white text-lg font-semibold mb-1">
                {isLoading ? "Yükleniyor..." : userInfo.name || "Antrenör"}
              </Text>
              <Text className="text-gray-400 text-sm">
                {isLoading
                  ? "Yükleniyor..."
                  : userInfo.uzmanliklar.length > 0
                    ? userInfo.uzmanliklar.join(", ")
                    : "Uzmanlık belirtilmemiş"}
              </Text>
            </View>

            {/* Düzenle Butonu - KALDIRILDI */}
          </View>
        </View>

        {/* Menü Grid */}
        <View className="mx-6 mb-6">
          <View className="flex-row flex-wrap justify-between">
            {menuItems.slice(0, 6).map((item, index) => (
              <MenuCard
                key={index}
                title={item.title}
                icon={item.icon}
                onPress={() => handleTabPress(item.title)}
              />
            ))}
          </View>
          {/* MyQR Kartı - Tam Ortalanmış */}
          <View className="flex-row justify-center">
            <MenuCard
              title={menuItems[6].title}
              icon={menuItems[6].icon}
              onPress={() => handleTabPress(menuItems[6].title)}
            />
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="home" />

      {/* MODAL - DÜZENLEME - GÜNCELLENMİŞ FONTLAR */}
      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.8)",
            justifyContent: "center",
            alignItems: "center",
            padding: 16,
          }}
        >
          <View
            style={{
              backgroundColor: "#3A4857",
              borderRadius: 16,
              padding: 20,
              width: "100%",
              maxWidth: 400,
            }}
          >
            {/* Modal Header */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 18,
                  fontWeight: "600",
                }}
              >
                Profil Düzenle
              </Text>
              <TouchableOpacity
                onPress={() => setIsEditModalVisible(false)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: "#6B7280",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="close" size={18} color="white" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={{ maxHeight: 380 }}
              showsVerticalScrollIndicator={false}
            >
              {/* İsim Düzenleme */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    color: "#9CA3AF",
                    fontSize: 13,
                    marginBottom: 6,
                    fontWeight: "400",
                  }}
                >
                  Ad Soyad
                </Text>
                <TextInput
                  value={userInfo.name}
                  onChangeText={(text) =>
                    setUserInfo({ ...userInfo, name: text })
                  }
                  style={{
                    backgroundColor: "#4A5568",
                    color: "white",
                    padding: 14,
                    borderRadius: 8,
                    fontSize: 15,
                    fontWeight: "400",
                  }}
                  placeholder="Ad Soyad"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Boy */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    color: "#9CA3AF",
                    fontSize: 13,
                    marginBottom: 6,
                    fontWeight: "400",
                  }}
                >
                  Boy (cm)
                </Text>
                <TextInput
                  value={userInfo.height}
                  onChangeText={(text) =>
                    setUserInfo({ ...userInfo, height: text })
                  }
                  style={{
                    backgroundColor: "#4A5568",
                    color: "white",
                    padding: 14,
                    borderRadius: 8,
                    fontSize: 15,
                    fontWeight: "400",
                  }}
                  placeholder="180"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                />
              </View>

              {/* Kilo */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    color: "#9CA3AF",
                    fontSize: 13,
                    marginBottom: 6,
                    fontWeight: "400",
                  }}
                >
                  Kilo (kg)
                </Text>
                <TextInput
                  value={userInfo.weight}
                  onChangeText={(text) =>
                    setUserInfo({ ...userInfo, weight: text })
                  }
                  style={{
                    backgroundColor: "#4A5568",
                    color: "white",
                    padding: 14,
                    borderRadius: 8,
                    fontSize: 15,
                    fontWeight: "400",
                  }}
                  placeholder="65"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                />
              </View>

              {/* Yaş */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    color: "#9CA3AF",
                    fontSize: 13,
                    marginBottom: 6,
                    fontWeight: "400",
                  }}
                >
                  Yaş
                </Text>
                <TextInput
                  value={userInfo.age}
                  onChangeText={(text) =>
                    setUserInfo({ ...userInfo, age: text })
                  }
                  style={{
                    backgroundColor: "#4A5568",
                    color: "white",
                    padding: 14,
                    borderRadius: 8,
                    fontSize: 15,
                    fontWeight: "400",
                  }}
                  placeholder="22"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                />
              </View>

              {/* Cinsiyet */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    color: "#9CA3AF",
                    fontSize: 13,
                    marginBottom: 6,
                    fontWeight: "400",
                  }}
                >
                  Cinsiyet
                </Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor:
                        userInfo.gender === "Erkek" ? "#21BBD5" : "#4A5568",
                      padding: 14,
                      borderRadius: 8,
                      alignItems: "center",
                    }}
                    onPress={() =>
                      setUserInfo({ ...userInfo, gender: "Erkek" })
                    }
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 15,
                        fontWeight: "400",
                      }}
                    >
                      Erkek
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor:
                        userInfo.gender === "Kadın" ? "#21BBD5" : "#4A5568",
                      padding: 14,
                      borderRadius: 8,
                      alignItems: "center",
                    }}
                    onPress={() =>
                      setUserInfo({ ...userInfo, gender: "Kadın" })
                    }
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 15,
                        fontWeight: "400",
                      }}
                    >
                      Kadın
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            {/* Modal Footer Butonları */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 20,
              }}
            >
              <TouchableOpacity
                style={{
                  backgroundColor: "#6B7280",
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  borderRadius: 20,
                  flex: 1,
                  marginRight: 6,
                }}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text
                  style={{
                    color: "white",
                    textAlign: "center",
                    fontWeight: "500",
                    fontSize: 14,
                  }}
                >
                  İptal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: "#21BBD5",
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  borderRadius: 20,
                  flex: 1,
                  marginLeft: 6,
                }}
                onPress={handleSave}
              >
                <Text
                  style={{
                    color: "white",
                    textAlign: "center",
                    fontWeight: "500",
                    fontSize: 14,
                  }}
                >
                  Kaydet
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
