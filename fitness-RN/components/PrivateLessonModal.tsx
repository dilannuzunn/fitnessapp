import React, { useState } from "react";
import {
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface PrivateLesson {
  id: number;
  date: string;
  time: string;
  room: string;
  member: string;
  trainer: string;
  status: "Planlandı" | "Onaylandı";
}

interface PrivateLessonModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (lessonData: Omit<PrivateLesson, "id">) => void;
  editingLesson?: PrivateLesson | null;
}

export default function PrivateLessonModal({
  visible,
  onClose,
  onSave,
  editingLesson,
}: PrivateLessonModalProps) {
  const [memberName, setMemberName] = useState(editingLesson?.member || "");
  const [trainerName, setTrainerName] = useState(editingLesson?.trainer || "");
  const [lessonDate, setLessonDate] = useState(editingLesson?.date || "");
  const [lessonTime, setLessonTime] = useState(editingLesson?.time || "");
  const [roomNumber, setRoomNumber] = useState(editingLesson?.room || "");

  const resetForm = () => {
    setMemberName(editingLesson?.member || "");
    setTrainerName(editingLesson?.trainer || "");
    setLessonDate(editingLesson?.date || "");
    setLessonTime(editingLesson?.time || "");
    setRoomNumber(editingLesson?.room || "");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = () => {
    if (
      memberName.trim() &&
      trainerName.trim() &&
      lessonDate.trim() &&
      lessonTime.trim() &&
      roomNumber.trim()
    ) {
      const lessonData = {
        date: lessonDate.trim(),
        time: lessonTime.trim(),
        room: roomNumber.trim(),
        member: memberName.trim(),
        trainer: trainerName.trim(),
        status: "Planlandı" as const,
      };

      onSave(lessonData);
      handleClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-[#2A2C38] pt-16">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 border-b border-[#3A4857]">
          <TouchableOpacity onPress={handleClose}>
            <Ionicons name="close" size={24} color="#9CA3AF" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">
            {editingLesson ? "Özel Dersi Düzenle" : "Yeni Özel Ders"}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            className="bg-[#21BBD5] px-4 py-2 rounded-lg"
          >
            <Text className="text-white font-semibold">Kaydet</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-6 py-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Member Section */}
          <View className="mb-6">
            <Text className="text-white text-lg font-semibold mb-4">
              Üye Bilgileri
            </Text>

            <View className="mb-4">
              <Text className="text-gray-300 text-sm mb-2">Üye Adı</Text>
              <TextInput
                className="text-white text-lg bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568]"
                placeholder="Üye adını giriniz"
                placeholderTextColor="#9CA3AF"
                value={memberName}
                onChangeText={setMemberName}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Trainer Section */}
          <View className="mb-6">
            <Text className="text-white text-lg font-semibold mb-4">
              Antrenör Bilgileri
            </Text>

            <View className="mb-4">
              <Text className="text-gray-300 text-sm mb-2">Antrenör Adı</Text>
              <TextInput
                className="text-white text-lg bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568]"
                placeholder="Antrenör adını giriniz"
                placeholderTextColor="#9CA3AF"
                value={trainerName}
                onChangeText={setTrainerName}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Lesson Details Section */}
          <View className="mb-6">
            <Text className="text-white text-lg font-semibold mb-4">
              Ders Detayları
            </Text>

            <View className="mb-4">
              <Text className="text-gray-300 text-sm mb-2">Tarih</Text>
              <TextInput
                className="text-white text-lg bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568]"
                placeholder="Örn: 25 Ocak 2025"
                placeholderTextColor="#9CA3AF"
                value={lessonDate}
                onChangeText={setLessonDate}
              />
            </View>

            <View className="mb-4">
              <Text className="text-gray-300 text-sm mb-2">Saat</Text>
              <TextInput
                className="text-white text-lg bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568]"
                placeholder="Örn: 14:00"
                placeholderTextColor="#9CA3AF"
                value={lessonTime}
                onChangeText={setLessonTime}
              />
            </View>

            <View className="mb-4">
              <Text className="text-gray-300 text-sm mb-2">Salon</Text>
              <TextInput
                className="text-white text-lg bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568]"
                placeholder="Salon numarası (Örn: Salon 1)"
                placeholderTextColor="#9CA3AF"
                value={roomNumber}
                onChangeText={setRoomNumber}
              />
            </View>
          </View>

          {/* Information Note */}
          <View className="bg-[#3A4857] rounded-xl p-4 mb-6">
            <View className="flex-row items-start">
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#21BBD5"
                className="mr-3 mt-0.5"
              />
              <View className="flex-1">
                <Text className="text-[#21BBD5] font-semibold mb-1">Bilgi</Text>
                <Text className="text-gray-300 text-sm leading-5">
                  Yeni ders "Planlandı" durumunda oluşturulacaktır. Antrenör
                  onayladıktan sonra durum "Onaylandı" olarak değişecektir.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
