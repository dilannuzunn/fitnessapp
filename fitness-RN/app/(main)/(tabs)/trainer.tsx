// app/(main)/(tabs)/trainer.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import MenuCard from "@/components/MenuCard";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuthStore } from "@/store/authStore";

const API_BASE_URL = "http://10.0.2.2:5196"; // backend URL

export default function TrainerScreen() {
  const { clearAuth } = useAuthStore();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const [userInfo, setUserInfo] = useState({
    name: "Masi Ramezanzade", // başlangıç değeri
    role: "Antrenör",
    height: "180",
    weight: "65",
    age: "22",
  });

  useEffect(() => {
    const fetchTrainer = async () => {
      try {
        const token = await AsyncStorage.getItem("token"); // token varsa ekle

        const response = await fetch(`${API_BASE_URL}/api/admin/Antrenor/17`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!response.ok) throw new Error("Antrenör bilgisi alınamadı");

        const data = await response.json();

        // sadece name alanını güncelle
        setUserInfo((prev) => ({
          ...prev,
          name: `${data.Ad} ${data.Soyad}`,
        }));
      } catch (err) {
        console.log(err);
      }
    };

    fetchTrainer();
  }, []);

  const menuItems = [
    { title: "Salon\nDetayları", icon: "card-outline" },
    { title: "Antrenman Takibi", icon: "fitness-outline" },
    { title: "Hazır Programlar", icon: "calendar-outline" },
    { title: "Grup Dersleri", icon: "people-circle-outline" },
    { title: "Özel Dersler", icon: "person-outline" },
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
      <PageHeader title="DIDPOOLFIT" showBackButton={true} />

      {/* Çıkış Butonu */}
      <TouchableOpacity
        onPress={handleLogout}
        className="absolute top-16 right-6 z-50 px-4 py-4"
      >
        <Text className="text-[#21BBD5] font-semibold text-base">Çıkış</Text>
      </TouchableOpacity>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Kullanıcı Profil Kartı */}
        <View className="mx-6 mt-6 mb-8">
          <View className="bg-[#3A3D4A] rounded-2xl p-6 flex-row items-center">
            {/* Avatar */}
            <View className="w-16 h-16 rounded-full mr-4 overflow-hidden">
              <LinearGradient
                colors={["#FB923C", "#EF4444"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="flex-1 items-center justify-center"
              >
                <Text className="text-white text-lg font-bold">
                  {userInfo.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </Text>
              </LinearGradient>
            </View>

            {/* Kullanıcı Bilgileri */}
            <View className="flex-1">
              <Text className="text-white text-lg font-semibold mb-1">
                {userInfo.name}
              </Text>
              <Text className="text-gray-400 text-sm">{userInfo.role}</Text>
            </View>

            {/* Düzenle Butonu - KALDIRILDI */}
          </View>

          {/* İstatistikler */}
          <View className="flex-row mt-6 space-x-4">
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {userInfo.height}cm
              </Text>
              <Text className="text-gray-400 text-sm">Boy</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {userInfo.weight}kg
              </Text>
              <Text className="text-gray-400 text-sm">Kilo</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {userInfo.age}yo
              </Text>
              <Text className="text-gray-400 text-sm">Yaş</Text>
            </View>
          </View>
        </View>

        {/* Menü Grid */}
        <View className="mx-6 mb-6">
          <View className="flex-row flex-wrap justify-between">
            {menuItems.map((item, index) => (
              <MenuCard
                key={index}
                title={item.title}
                icon={item.icon}
                onPress={() => handleTabPress(item.title)}
              />
            ))}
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
