import React, { useState, useEffect } from "react";
import { View, Modal, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import { TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface GroupClass {
  id: number;
  name: string;
  time: string;
  day: string;
  capacity: string;
  instructor: string;
  status: "Düzenle";
}

interface GroupClassModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (groupClass: Omit<GroupClass, "id"> | GroupClass) => void;
  editingClass?: GroupClass | null;
}

const days = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
];

export default function GroupClassModal({
  visible,
  onClose,
  onSave,
  editingClass,
}: GroupClassModalProps) {
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [day, setDay] = useState("Pazartesi");
  const [capacity, setCapacity] = useState("");
  const [instructor, setInstructor] = useState("");
  const [showDayPicker, setShowDayPicker] = useState(false);

  useEffect(() => {
    if (editingClass) {
      setName(editingClass.name);
      setTime(editingClass.time);
      setDay(editingClass.day);
      setCapacity(editingClass.capacity);
      setInstructor(editingClass.instructor);
    } else {
      // Reset form for new class
      setName("");
      setTime("");
      setDay("Pazartesi");
      setCapacity("");
      setInstructor("");
    }
  }, [editingClass, visible]);

  const handleSave = () => {
    if (!name || !time || !day || !capacity || !instructor) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun");
      return;
    }

    const classData = {
      name,
      time,
      day,
      capacity,
      instructor,
      status: "Düzenle" as const,
    };

    if (editingClass) {
      onSave({ ...classData, id: editingClass.id });
    } else {
      onSave(classData);
    }

    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View className="flex-1 bg-[#2A2C38]">
        {/* Header */}
        <View className="flex-row items-center justify-between p-6 border-b border-gray-600">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold">
            {editingClass ? "Grup Dersini Düzenle" : "Yeni Grup Dersi"}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6">
          {/* Class Name */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Ders Adı
            </Text>
            <TextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={name}
              onChangeText={setName}
              placeholder="Örn: Pilates, Yoga, Crossfit"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Time */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">Saat</Text>
            <TextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={time}
              onChangeText={setTime}
              placeholder="Örn: 09:00-10:00"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Day Picker */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">Gün</Text>
            <TouchableOpacity
              className="bg-[#3A4857] p-4 rounded-xl flex-row items-center justify-between"
              onPress={() => setShowDayPicker(!showDayPicker)}
            >
              <Text className="text-white">{day}</Text>
              <Ionicons
                name={showDayPicker ? "chevron-up" : "chevron-down"}
                size={20}
                color="#9CA3AF"
              />
            </TouchableOpacity>

            {showDayPicker && (
              <View className="bg-[#3A4857] rounded-xl mt-2 overflow-hidden">
                {days.map((dayOption) => (
                  <TouchableOpacity
                    key={dayOption}
                    className="p-4 border-b border-gray-600 last:border-b-0"
                    onPress={() => {
                      setDay(dayOption);
                      setShowDayPicker(false);
                    }}
                  >
                    <Text
                      className={`${
                        day === dayOption ? "text-[#21BBD5]" : "text-white"
                      }`}
                    >
                      {dayOption}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Capacity */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Kapasite
            </Text>
            <TextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={capacity}
              onChangeText={setCapacity}
              placeholder="Örn: 12/15 Kişi"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Instructor */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Eğitmen
            </Text>
            <TextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={instructor}
              onChangeText={setInstructor}
              placeholder="Eğitmen adı"
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
