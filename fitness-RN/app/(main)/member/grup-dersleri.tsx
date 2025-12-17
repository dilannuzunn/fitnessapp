import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import { useGroupClassStore } from "@/store/groupClassStore";
import { Ionicons } from "@expo/vector-icons";

export default function MemberGroupClassesScreen() {
  const { groupClasses, enrollMemberInClass, removeMemberFromClass } =
    useGroupClassStore();
  const [enrolledClasses, setEnrolledClasses] = useState<number[]>([]);

  const handleEnroll = (classId: number) => {
    const groupClass = groupClasses.find((c) => c.DersId === classId);
    if (!groupClass) return;

    // Backend'de currentCapacity yok, bu yüzden kontrol kaldırıldı
    // if (groupClass.currentCapacity >= groupClass.Kapasite) {
    //   Alert.alert("Uyarı", "Bu ders kapasitesi dolmuş.");
    //   return;
    // }

    if (enrolledClasses.includes(classId)) {
      // Already enrolled, remove
      removeMemberFromClass(classId);
      setEnrolledClasses(enrolledClasses.filter((id) => id !== classId));
      Alert.alert("Başarılı", "Dersten çıkış yapılmıştır.");
    } else {
      // Enroll
      enrollMemberInClass(classId);
      setEnrolledClasses([...enrolledClasses, classId]);
      Alert.alert("Başarılı", "Derse kaydınız başarılı olmuştur.");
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
      >
        {groupClasses.length > 0 ? (
          groupClasses.map((groupClass) => {
            const isEnrolled = enrolledClasses.includes(groupClass.DersId);
            const firstTimeSlot =
              groupClass.Gunler && groupClass.Gunler.length > 0
                ? groupClass.Gunler[0]
                : null;

            return (
              <View
                key={groupClass.DersId}
                className="bg-[#3A4857] rounded-2xl p-5 mb-4"
              >
                {/* Header with Class Name and Status */}
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-white font-bold text-lg flex-1">
                    {groupClass.DersAdi}
                  </Text>
                  <View className="bg-green-500 px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-semibold">
                      Aktif
                    </Text>
                  </View>
                </View>

                {/* Time */}
                <View className="flex-row items-center mb-3">
                  <Ionicons name="time" size={16} color="#21BBD5" />
                  <Text className="text-gray-400 text-sm ml-2">
                    {firstTimeSlot
                      ? `${firstTimeSlot.BaslangicSaati.substring(
                          0,
                          5
                        )} - ${firstTimeSlot.BitisSaati.substring(0, 5)}`
                      : "Saat bilgisi yok"}
                  </Text>
                </View>

                {/* Days */}
                <View className="flex-row items-center mb-3">
                  <Ionicons name="calendar" size={16} color="#21BBD5" />
                  <Text className="text-gray-400 text-sm ml-2">
                    {groupClass.Gunler
                      ? groupClass.Gunler.map((g) => g.Gun).join(", ")
                      : "Gün bilgisi yok"}
                  </Text>
                </View>

                {/* Capacity */}
                <View className="mb-3">
                  <Text className="text-gray-400 text-sm">
                    Kapasite: {groupClass.Kapasite} Kişi
                  </Text>
                </View>

                {/* Instructor */}
                <View className="flex-row items-center mb-4">
                  <Ionicons name="person" size={16} color="#21BBD5" />
                  <Text className="text-gray-300 text-sm ml-2">Eğitmen:</Text>
                  <Text className="text-white text-sm font-medium ml-1">
                    {groupClass.Antrenor}
                  </Text>
                </View>

                {/* Enroll Button */}
                <TouchableOpacity
                  onPress={() => handleEnroll(groupClass.DersId)}
                  className="bg-[#21BBD5] py-3 rounded-lg"
                >
                  <Text className="text-center font-semibold text-white">
                    {isEnrolled ? "Dersten Çık" : "Derse Katıl"}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })
        ) : (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="people-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 text-center">
              Henüz grup dersi bulunmuyor
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
