import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useAppointmentsStore } from "@/store/member/appointmentsStore";
import { Ionicons } from "@expo/vector-icons";

export default function RandevularimScreen() {
  const [activeTab, setActiveTab] = useState<"grup" | "ozel">("grup");
  const { groupClasses, privateLessons, loading, error, loadAllAppointments } =
    useAppointmentsStore();

  useEffect(() => {
    // Verileri yükle - app açıldığında bir kere çalıştır
    loadAllAppointments();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aktif":
      case "Onaylandı":
        return "#22C55E"; // green-500
      case "Planlandı":
        return "#F59E0B"; // amber-500
      case "Tamamlandı":
        return "#6B7280"; // gray-500
      case "İptal":
        return "#EF4444"; // red-500
      default:
        return "#6B7280";
    }
  };

  const getStatusBackground = (status: string) => {
    switch (status) {
      case "Aktif":
      case "Onaylandı":
        return "bg-green-500/20";
      case "Planlandı":
        return "bg-amber-500/20";
      case "Tamamlandı":
        return "bg-gray-500/20";
      case "İptal":
        return "bg-red-500/20";
      default:
        return "bg-gray-500/20";
    }
  };

  const filteredGroupClasses = useMemo(() => {
    return groupClasses.filter((cls) => cls.status === "Aktif");
  }, [groupClasses]);

  const filteredPrivateLessons = useMemo(() => {
    return privateLessons.filter(
      (lesson) =>
        lesson.status === "Planlandı" || lesson.status === "Onaylandı",
    );
  }, [privateLessons]);

  // Her segment için sayı hesaplama
  const getSegmentCount = (tab: "grup" | "ozel") => {
    if (tab === "grup") {
      return filteredGroupClasses.length;
    } else {
      return filteredPrivateLessons.length;
    }
  };

  const renderGroupClass = (groupClass: (typeof groupClasses)[0]) => (
    <View key={groupClass.id} className="bg-[#3A4857] rounded-2xl p-6 mb-4">
      {/* Header */}
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1 pr-4">
          <Text className="text-white text-xl font-bold mb-2">
            {groupClass.groupClassName}
          </Text>
          <View className="flex-row items-center mb-2">
            <Ionicons name="person-outline" size={16} color="#21BBD5" />
            <Text className="text-gray-300 text-sm ml-2">
              Eğitmen: {groupClass.trainer}
            </Text>
          </View>
        </View>
        <View
          className={`${getStatusBackground(
            groupClass.status,
          )} px-3 py-1 rounded-full`}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: getStatusColor(groupClass.status) }}
          >
            {groupClass.status}
          </Text>
        </View>
      </View>

      {/* Details */}
      <View className="gap-3">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{groupClass.date}</Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{groupClass.time}</Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="location-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{groupClass.room}</Text>
        </View>
      </View>
    </View>
  );

  const renderPrivateLesson = (lesson: (typeof privateLessons)[0]) => (
    <View key={lesson.id} className="bg-[#3A4857] rounded-2xl p-6 mb-4">
      {/* Header */}
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1 pr-4">
          <Text className="text-white text-xl font-bold mb-1">
            {lesson.trainer}
          </Text>
          {lesson.trainerSpecialty && (
            <Text className="text-cyan-400 text-sm font-medium mb-3">
              {lesson.trainerSpecialty}
            </Text>
          )}
          {lesson.goal && (
            <View className="flex-row items-center mb-2">
              <Ionicons name="flag-outline" size={16} color="#21BBD5" />
              <Text className="text-gray-300 text-sm ml-2">
                Hedef: {lesson.goal}
              </Text>
            </View>
          )}
        </View>
        <View
          className={`${getStatusBackground(
            lesson.status,
          )} px-3 py-1 rounded-full`}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: getStatusColor(lesson.status) }}
          >
            {lesson.status}
          </Text>
        </View>
      </View>

      {/* Details */}
      <View className="gap-3">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{lesson.date}</Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">
            {lesson.time} {lesson.duration && `(${lesson.duration})`}
          </Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="location-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{lesson.room}</Text>
        </View>
      </View>

      {/* Booking Date */}
      {lesson.bookingDate && (
        <View className="bg-[#21BBD5]/10 rounded-lg p-3 mt-4">
          <Text className="text-[#21BBD5] text-xs">
            Rezervasyon:{" "}
            {new Date(lesson.bookingDate).toLocaleDateString("tr-TR")}
          </Text>
        </View>
      )}

      {/* Durum Göstergesi */}
      {lesson.status === "Planlandı" && (
        <View className="bg-amber-500/10 rounded-lg p-3 mt-3 border border-amber-500/30">
          <Text className="text-amber-400 text-xs">
            ⏳ Antrenörün onayını bekliyorsunuz
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Randevularım"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Tab Bar */}
      <View className="px-6 pt-6 pb-4">
        <View className="flex-row bg-[#3A4857] rounded-xl p-1">
          <TouchableOpacity
            className={`flex-1 py-3 rounded-lg ${
              activeTab === "grup" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
            onPress={() => setActiveTab("grup")}
          >
            <Text
              className={`text-center text-sm font-medium ${
                activeTab === "grup" ? "text-white" : "text-gray-400"
              }`}
            >
              Grup Derslerim
            </Text>
            <Text
              className={`text-center text-xs mt-1 ${
                activeTab === "grup" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {getSegmentCount("grup")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 py-3 rounded-lg ${
              activeTab === "ozel" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
            onPress={() => setActiveTab("ozel")}
          >
            <Text
              className={`text-center text-sm font-medium ${
                activeTab === "ozel" ? "text-white" : "text-gray-400"
              }`}
            >
              Özel Derslerim
            </Text>
            <Text
              className={`text-center text-xs mt-1 ${
                activeTab === "ozel" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {getSegmentCount("ozel")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {loading ? (
          <View className="flex-1 items-center justify-center mt-20">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Randevular yükleniyor...</Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
            <Text className="text-red-400 text-lg mt-6 mb-3 text-center">
              Bir hata oluştu
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8">
              {error}
            </Text>
          </View>
        ) : activeTab === "grup" ? (
          <View>
            {filteredGroupClasses.length > 0 ? (
              <View>
                <Text className="text-gray-400 text-sm mb-4">
                  Aktif grup derslerin ({filteredGroupClasses.length})
                </Text>
                {filteredGroupClasses.map(renderGroupClass)}
              </View>
            ) : (
              <View className="flex-1 items-center justify-center mt-20">
                <Ionicons name="people-outline" size={64} color="#6B7280" />
                <Text className="text-gray-400 text-lg mt-6 mb-3 text-center">
                  Aktif grup dersiniz bulunmuyor
                </Text>
                <Text className="text-gray-500 text-sm text-center px-8 leading-6">
                  Grup derslerine katılmak için{"\n"}ders programını
                  inceleyebilirsiniz
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View>
            {filteredPrivateLessons.length > 0 ? (
              <View>
                <Text className="text-gray-400 text-sm mb-4">
                  Özel dersleriniz ({filteredPrivateLessons.length})
                </Text>
                {filteredPrivateLessons.map(renderPrivateLesson)}
              </View>
            ) : (
              <View className="flex-1 items-center justify-center mt-20">
                <Ionicons name="person-outline" size={64} color="#6B7280" />
                <Text className="text-gray-400 text-lg mt-6 mb-3 text-center">
                  Özel dersiniz bulunmuyor
                </Text>
                <Text className="text-gray-500 text-sm text-center px-8 leading-6">
                  Antrenörler sayfasından özel ders{"\n"}talebinde
                  bulunabilirsiniz
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Info Card */}
        <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-6 mt-4">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={24} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] font-semibold mb-2">
                Önemli Bilgi
              </Text>
              <Text className="text-gray-300 text-sm leading-6">
                {activeTab === "grup"
                  ? "Grup derslerinden çıkmak için resepsiyonla iletişime geçiniz. Ders saatinden 2 saat önce iptal edebilirsiniz."
                  : 'Özel ders iptal işlemleri için antrenörünüzle veya resepsiyonla iletişime geçiniz. 24 saat önceden haber verilmelidir. \n \n Özel ders rezervasyonu yapmak için yan menüden "ANTRENÖRLER" sayfasını ziyaret edebilirsiniz.'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="appointments" />
    </View>
  );
}
