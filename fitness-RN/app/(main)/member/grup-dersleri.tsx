import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import { useMemberGroupClassStore } from "@/store/member/memberGroupClassStore";
import { Ionicons } from "@expo/vector-icons";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";

export default function MemberGroupClassesScreen() {
  const {
    groupClasses,
    loading,
    error,
    loadGroupClasses,
    enrollInClass,
    leaveClass,
  } = useMemberGroupClassStore();

  useEffect(() => {
    loadGroupClasses();
  }, []);

  // Sayfa focus olduğunda veri yeniden yükle
  useFocusEffect(
    useCallback(() => {
      loadGroupClasses();
    }, [loadGroupClasses]),
  );

  const handleEnroll = async (classId: number, enrollDate: string, isEnrolled: boolean) => {
    let success: boolean;

    if (isEnrolled) {
      // Already enrolled, remove
      success = await leaveClass(classId);
      if (success) {
        Alert.alert("Başarılı", "Dersten çıkış yapılmıştır.");
      } else {
        Alert.alert("Hata", "Dersten çıkış yapılamadı.");
      }
    } else {
      // Enroll on specific date
      success = await enrollInClass(classId, enrollDate);
      if (success) {
        Alert.alert("Başarılı", "Derse kaydınız başarılı olmuştur.");
      } else {
        Alert.alert("Hata", "Derse katılım sağlanamadı.");
      }
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Grup Dersleri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {loading ? (
          <View className="flex-1 items-center justify-center mt-20">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Dersler yükleniyor...</Text>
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
        ) : groupClasses.length > 0 ? (
          groupClasses.map((groupClass) => {
            const firstTimeSlot =
              groupClass.schedule && groupClass.schedule.length > 0
                ? groupClass.schedule[0]
                : null;

            return (
              <View
                key={groupClass.id}
                className="bg-[#3A4857] rounded-2xl p-5 mb-4"
              >
                {/* Header with Class Name and Status */}
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-white font-bold text-lg flex-1">
                    {groupClass.className}
                  </Text>
                  <View
                    className={`px-3 py-1 rounded-full ${
                      groupClass.isEnrolled ? "bg-green-500" : "bg-gray-500"
                    }`}
                  >
                    <Text className="text-white text-xs font-semibold">
                      {groupClass.isEnrolled ? "Kayıtlı" : "Aktif"}
                    </Text>
                  </View>
                </View>

                {/* Time */}
                <View className="flex-row items-center mb-3">
                  <Ionicons name="time" size={16} color="#21BBD5" />
                  <Text className="text-gray-400 text-sm ml-2">
                    {firstTimeSlot
                      ? `${firstTimeSlot.startTime} - ${firstTimeSlot.endTime}`
                      : groupClass.time}
                  </Text>
                </View>

                {/* Days */}
                <View className="flex-row items-center mb-3">
                  <Ionicons name="calendar" size={16} color="#21BBD5" />
                  <Text className="text-gray-400 text-sm ml-2">
                    {groupClass.schedule && groupClass.schedule.length > 0
                      ? groupClass.schedule.map((g) => g.day).join(", ")
                      : groupClass.date}
                  </Text>
                </View>

                {/* Capacity */}
                <View className="mb-3">
                  <Text className="text-gray-400 text-sm">
                    Kapasite: {groupClass.maxCapacity} Kişi
                  </Text>
                </View>

                {/* Instructor */}
                {groupClass.instructor && (
                  <View className="flex-row items-center mb-3">
                    <Ionicons name="person" size={16} color="#21BBD5" />
                    <Text className="text-gray-300 text-sm ml-2">Eğitmen:</Text>
                    <Text className="text-white text-sm font-medium ml-1">
                      {groupClass.instructor}
                    </Text>
                  </View>
                )}

                {/* Room/Salon */}
                {groupClass.room && (
                  <View className="flex-row items-center mb-4">
                    <Ionicons name="home" size={16} color="#21BBD5" />
                    <Text className="text-gray-300 text-sm ml-2">Salon:</Text>
                    <Text className="text-white text-sm font-medium ml-1">
                      {groupClass.room}
                    </Text>
                  </View>
                )}

                {/* Description */}
                {groupClass.description && (
                  <View className="mb-4">
                    <Text className="text-gray-400 text-sm">
                      {groupClass.description}
                    </Text>
                  </View>
                )}

                {/* Schedule with Enroll Buttons */}
                {groupClass.schedule && groupClass.schedule.length > 0 ? (
                  <View className="mb-4">
                    <Text className="text-gray-300 text-sm font-semibold mb-3">
                      Ders Tarihleri ve Katılım:
                    </Text>
                    {groupClass.schedule.map((slot, idx) => {
                      const scheduleDate = new Date(slot.date).toLocaleDateString("tr-TR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      });
                      return (
                        <View
                          key={idx}
                          className={`flex-row items-center justify-between bg-[#2A2C38] p-3 rounded-lg mb-2 ${
                            slot.isCanceled ? "opacity-60" : ""
                          }`}
                        >
                          <View className="flex-1">
                            <View className="flex-row items-center gap-2">
                              <Text className="text-white text-sm font-medium">
                                {scheduleDate} ({slot.day})
                              </Text>
                              {slot.isCanceled && (
                                <View className="bg-red-500 px-2 py-1 rounded">
                                  <Text className="text-white text-xs font-semibold">
                                    İPTAL
                                  </Text>
                                </View>
                              )}
                            </View>
                            <Text className="text-gray-400 text-xs">
                              {slot.startTime} - {slot.endTime}
                            </Text>
                          </View>
                          {!slot.isCanceled ? (
                            <TouchableOpacity
                              onPress={() => {
                                handleEnroll(
                                  groupClass.id,
                                  slot.date,
                                  slot.isEnrolled // Bu tarihte katılıp katılmadığını kontrol et
                                );
                              }}
                              className={`px-4 py-2 rounded-lg ${
                                slot.isEnrolled // Her tarih için ayrı kontrol
                                  ? "bg-red-500"
                                  : "bg-[#21BBD5]"
                              }`}
                            >
                              <Text className="text-white text-xs font-semibold">
                                {slot.isEnrolled ? "Çık" : "Katıl"}
                              </Text>
                            </TouchableOpacity>
                          ) : (
                            <View className="px-4 py-2 rounded-lg bg-gray-600">
                              <Text className="text-white text-xs font-semibold">
                                İptal
                              </Text>
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={() => {
                      handleEnroll(groupClass.id, "", groupClass.isEnrolled);
                    }}
                    className={`py-3 rounded-lg mb-4 ${
                      groupClass.isEnrolled ? "bg-red-500" : "bg-[#21BBD5]"
                    }`}
                  >
                    <Text className="text-center font-semibold text-white">
                      {groupClass.isEnrolled ? "Dersten Çık" : "Derse Katıl"}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        ) : (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="list-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-6">
              Henüz grup dersi bulunmamaktadır.
            </Text>
          </View>
        )}
      </ScrollView>
      <RoleBasedBottomNav role="member" />
    </View>
  );
}
