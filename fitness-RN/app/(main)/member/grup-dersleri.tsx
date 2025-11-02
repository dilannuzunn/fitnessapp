import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import { useGroupClassStorage } from "@/context/GroupClassStorageContext";
import { Ionicons } from "@expo/vector-icons";

export default function MemberGroupClassesScreen() {
  const { groupClasses, enrollMemberInClass, removeMemberFromClass } =
    useGroupClassStorage();
  const [enrolledClasses, setEnrolledClasses] = useState<number[]>([]);

  const handleEnroll = (classId: number) => {
    const groupClass = groupClasses.find((c) => c.id === classId);
    if (!groupClass) return;

    if (groupClass.currentCapacity >= groupClass.capacity) {
      Alert.alert("Uyarı", "Bu ders kapasitesi dolmuş.");
      return;
    }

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
            const isFull = groupClass.currentCapacity >= groupClass.capacity;
            const isEnrolled = enrolledClasses.includes(groupClass.id);

            return (
              <View
                key={groupClass.id}
                className="bg-[#3A4857] rounded-2xl p-5 mb-4"
              >
                {/* Header with Class Name and Status */}
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-white font-bold text-lg flex-1">
                    {groupClass.name}
                  </Text>
                  <View
                    className={`px-3 py-1 rounded-full ${
                      isFull ? "bg-red-500" : "bg-green-500"
                    }`}
                  >
                    <Text className="text-white text-xs font-semibold">
                      {isFull ? "Dolu" : "Boş"}
                    </Text>
                  </View>
                </View>

                {/* Time */}
                <View className="flex-row items-center mb-3">
                  <Ionicons name="time" size={16} color="#21BBD5" />
                  <Text className="text-gray-400 text-sm ml-2">
                    {groupClass.startTime} - {groupClass.endTime}
                  </Text>
                </View>

                {/* Days */}
                <View className="flex-row items-center mb-3">
                  <Ionicons name="calendar" size={16} color="#21BBD5" />
                  <Text className="text-gray-400 text-sm ml-2">
                    {groupClass.days.join(", ")}
                  </Text>
                </View>

                {/* Capacity */}
                <View className="mb-3">
                  <Text className="text-gray-400 text-sm">
                    Katılımcılar: {groupClass.currentCapacity}/
                    {groupClass.capacity} Kişi
                  </Text>
                </View>

                {/* Instructor */}
                <View className="flex-row items-center mb-4">
                  <Ionicons name="person" size={16} color="#21BBD5" />
                  <Text className="text-gray-300 text-sm ml-2">Eğitmen:</Text>
                  <Text className="text-white text-sm font-medium ml-1">
                    {groupClass.instructor}
                  </Text>
                </View>

                {/* Enroll Button */}
                <TouchableOpacity
                  onPress={() => handleEnroll(groupClass.id)}
                  disabled={isFull && !isEnrolled}
                  className={`py-3 rounded-lg ${
                    isEnrolled
                      ? "bg-gray-600"
                      : isFull
                      ? "bg-gray-700"
                      : "bg-[#21BBD5]"
                  }`}
                >
                  <Text
                    className={`text-center font-semibold ${
                      isEnrolled || isFull ? "text-gray-400" : "text-white"
                    }`}
                  >
                    {isEnrolled
                      ? "Dersten Çık"
                      : isFull
                      ? "Kapasite Dolu"
                      : "Derse Katıl"}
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
