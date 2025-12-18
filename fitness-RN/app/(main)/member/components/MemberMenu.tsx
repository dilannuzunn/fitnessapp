import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useUserProfileStore } from "@/store/userProfileStore";
import { useAuthStore } from "@/store/authStore";

interface MemberMenuProps {
  visible: boolean;
  onClose: () => void;
}

export default function MemberMenu({ visible, onClose }: MemberMenuProps) {
  const { clearProfile } = useUserProfileStore();
  const { clearAuth } = useAuthStore();
  const screenWidth = Dimensions.get("window").width;
  const [slideAnim] = useState(new Animated.Value(screenWidth));

  React.useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: screenWidth,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const menuItems = [
    {
      icon: "notifications-outline",
      label: "Bildirimler",
      onPress: () => {
        onClose();
        router.push("../member/bildirimler");
      },
    },
    {
      icon: "chatbubble-ellipses-outline",
      label: "Diyet ChatBot",
      onPress: () => {
        onClose();
        router.navigate("../member/chatbot");
      },
    },
    {
      icon: "information-circle-outline",
      label: "Salon Bilgileri",
      onPress: () => {
        onClose();
        router.push("../member/salon-bilgileri");
      },
    },
    {
      icon: "cube-outline",
      label: "Salon Paketleri",
      onPress: () => {
        onClose();
        router.push("../member/salon-paketleri");
      },
    },
    {
      icon: "person-circle-outline",
      label: "Antrenörler",
      onPress: () => {
        onClose();
        router.push("../member/antrenorler");
      },
    },
    {
      icon: "ticket-outline",
      label: "Kuponlarım",
      onPress: () => {
        onClose();
        router.push("../member/kuponlarim");
      },
    },
    {
      icon: "log-out-outline",
      label: "Hesaptan çıkış yap",
      onPress: () => {
        onClose();
        handleLogout();
      },
      isLogout: true,
    },
  ];

  const handleLogout = () => {
    Alert.alert("Çıkış Yap", "Hesaptan çıkmak istediğinize emin misiniz?", [
      {
        text: "İptal",
        onPress: () => {},
        style: "cancel",
      },
      {
        text: "Çıkış Yap",
        onPress: async () => {
          clearProfile();
          await clearAuth();
          router.replace("/(auth)/otp");
        },
      },
    ]);
  };

  return (
    <Modal
      transparent
      visible={visible}
      onRequestClose={onClose}
      animationType="none"
    >
      <View className="flex-1 flex-row">
        {/* Backdrop */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          className="flex-1 bg-black/50"
        />

        {/* Slider Menu */}
        <Animated.View
          style={{
            transform: [{ translateX: slideAnim }],
            width: 280,
          }}
          className="bg-[#2A2C38] flex-1"
        >
          {/* Başlık */}
          <View className="px-6 py-6 border-b border-[#3A4857]">
            <Text className="text-white text-lg font-semibold">Menü</Text>
          </View>

          {/* Menu Items */}
          <View className="px-3 py-4">
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={item.onPress}
                className={`flex-row items-center py-4 px-3 rounded-xl ${
                  item.isLogout ? "bg-red-500/20" : "bg-[#3A4857]"
                } mb-2`}
              >
                <Ionicons
                  name={item.icon as any}
                  size={24}
                  color={item.isLogout ? "#EF4444" : "#21BBD5"}
                  style={{ marginRight: 12 }}
                />
                <Text
                  className={`text-base font-medium ${
                    item.isLogout ? "text-red-400" : "text-white"
                  }`}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Boşluk */}
          <View className="flex-1" />
        </Animated.View>
      </View>
    </Modal>
  );
}
