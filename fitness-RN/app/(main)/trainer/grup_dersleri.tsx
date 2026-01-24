import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useTrainerGroupClassStore } from "@/store/trainer/trainerGroupClassStore";
import type { TrainerGroupClass } from "@/services/trainer/trainerGroupClassService";

/* ================= ACCORDION COMPONENT ================= */

const AccordionItem = ({
  item,
  isExpanded,
  onToggle,
}: {
  item: TrainerGroupClass;
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const [animation] = useState(new Animated.Value(0));

  React.useEffect(() => {
    Animated.timing(animation, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  const heightInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.max(item.participants.length * 50 + 80, 120)],
  });

  const rotateInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View className="bg-[#3A4857] rounded-2xl mb-4 overflow-hidden">
      <TouchableOpacity
        onPress={onToggle}
        className="p-5 flex-row justify-between items-center"
      >
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <Text className="text-white text-lg font-bold mr-3">
              {item.name}
            </Text>
            <View className="px-2 py-1 rounded-xl bg-[#21BBD5]/20">
              <Text className="text-xs font-semibold text-[#21BBD5]">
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
            <Text className="text-[#21BBD5] text-sm font-semibold ml-2">
              Katılan Öğrenciler (Son 5)
            </Text>
          </View>
          {item.participants.length > 0 ? (
            item.participants.map((participant, index) => (
              <View
                key={index}
                className={`flex-row items-center py-3 ${
                  index === item.participants.length - 1
                    ? ""
                    : "border-b border-[#4A5568]"
                }`}
              >
                {participant.fotograf ? (
                  <Image
                    source={{ uri: participant.fotograf }}
                    className="w-10 h-10 rounded-full mr-3"
                  />
                ) : (
                  <View className="w-10 h-10 rounded-full bg-[#4ECDC4] items-center justify-center mr-3">
                    <Text className="text-white text-xs font-bold">
                      {`${participant.ad.charAt(0)}${participant.soyad.charAt(0)}`.toUpperCase()}
                    </Text>
                  </View>
                )}
                <Text className="text-gray-300 text-sm">
                  {`${participant.ad} ${participant.soyad}`}
                </Text>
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
  const {
    groupClasses,
    loading,
    error,
    expandedItems,
    loadGroupClasses,
    toggleExpanded,
  } = useTrainerGroupClassStore();

  useEffect(() => {
    loadGroupClasses();
  }, []);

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

  if (error) {
    return (
      <View className="flex-1 bg-[#2A2C38] items-center justify-center">
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text className="text-red-400 text-lg mt-6 mb-3 text-center">
          Bir hata oluştu
        </Text>
        <Text className="text-gray-500 text-sm text-center px-8 mb-4">
          {error}
        </Text>
        <TouchableOpacity
          className="bg-[#21BBD5] px-6 py-3 rounded-lg"
          onPress={loadGroupClasses}
        >
          <Text className="text-white font-medium">Tekrar Dene</Text>
        </TouchableOpacity>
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
          <View className="bg-[#3A4857] rounded-xl p-4 flex-1 mr-2">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[#21BBD5] text-2xl font-bold">
                  {groupClasses.length}
                </Text>
                <Text className="text-gray-400 text-xs">Aktif Ders</Text>
              </View>
              <Ionicons name="fitness" size={24} color="#21BBD5" />
            </View>
          </View>

          <View className="bg-[#3A4857] rounded-xl p-4 flex-1 ml-2">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[#4ECDC4] text-2xl font-bold">
                  {groupClasses.reduce(
                    (total, cls) => total + cls.currentStudents,
                    0,
                  )}
                </Text>
                <Text className="text-gray-400 text-xs">Toplam Katılımcı</Text>
              </View>
              <Ionicons name="people" size={24} color="#4ECDC4" />
            </View>
          </View>
        </View>

        {/* Classes List */}
        <View className="mx-6 mb-24">
          <Text className="text-white text-lg font-semibold mb-4">
            Aktif Dersler
          </Text>
          {groupClasses.length > 0 ? (
            groupClasses.map((item) => (
              <AccordionItem
                key={item.id}
                item={item}
                isExpanded={expandedItems.has(item.id)}
                onToggle={() => toggleExpanded(item.id)}
              />
            ))
          ) : (
            <View className="bg-[#3A4857] rounded-2xl p-8 items-center">
              <Ionicons name="fitness-outline" size={48} color="#21BBD5" />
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
