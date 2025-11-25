import React, { useState, useEffect } from "react";
import { View, Modal, ScrollView, TouchableOpacity, Alert, TextInput as RNTextInput } from "react-native";
import { Text } from "@/components/Text";
import TimeInput from "@/components/TimeInput";
import SimpleDropdown from "@/components/SimpleDropdown";
import { useTrainerStorage } from "@/context/TrainerStorageContext";
import { Ionicons } from "@expo/vector-icons";

interface GroupClass {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  days: string[];
  capacity: number;
  currentCapacity: number;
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
  const { trainers } = useTrainerStorage();

  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [capacity, setCapacity] = useState("");
  const [currentCapacity, setCurrentCapacity] = useState("");
  const [instructor, setInstructor] = useState("");

  useEffect(() => {
    if (editingClass) {
      setName(editingClass.name);
      setStartTime(editingClass.startTime);
      setEndTime(editingClass.endTime);
      setSelectedDays(editingClass.days || []);
      setCapacity(editingClass.capacity.toString());
      setCurrentCapacity(editingClass.currentCapacity.toString());
      setInstructor(editingClass.instructor);
    } else {
      // Reset form for new class
      setName("");
      setStartTime("");
      setEndTime("");
      setSelectedDays([]);
      setCapacity("");
      setCurrentCapacity("");
      setInstructor("");
    }
  }, [editingClass, visible]);

  const handleSave = () => {
    if (!name || !startTime || !endTime || selectedDays.length === 0 || !capacity || !currentCapacity || !instructor) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun");
      return;
    }

    const classData = {
      name,
      startTime,
      endTime,
      days: selectedDays,
      capacity: parseInt(capacity),
      currentCapacity: parseInt(currentCapacity),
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

        <ScrollView className="flex-1 p-6" nestedScrollEnabled={true}>
          {/* Class Name */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Ders Adı
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={name}
              onChangeText={setName}
              placeholder="Örn: Pilates, Yoga, Crossfit"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Start Time */}
          <View className="mb-6">
            <TimeInput
              value={startTime}
              onChangeText={setStartTime}
              label="Başlangıç Saati"
            />
          </View>

          {/* End Time */}
          <View className="mb-6">
            <TimeInput
              value={endTime}
              onChangeText={setEndTime}
              label="Bitiş Saati"
            />
          </View>

          {/* Trainer Selection Dropdown - Before Days */}
          <View className="mb-6">
            <SimpleDropdown
              options={trainers
                .filter((t) => t.offersGroupLessons === true)
                .map((t) => ({
                  id: t.id,
                  name: t.name,
                }))}
              selectedValue={instructor}
              onSelect={(option) => setInstructor(option.name)}
              label="Eğitmen"
              placeholder="Eğitmen seçiniz"
              searchEnabled={true}
            />
          </View>

          {/* Days Picker - Multiple selection */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-3">Günler</Text>
            <View className="flex-row flex-wrap gap-2">
              {days.map((dayOption) => (
                <TouchableOpacity
                  key={dayOption}
                  onPress={() => {
                    if (selectedDays.includes(dayOption)) {
                      setSelectedDays(selectedDays.filter((d) => d !== dayOption));
                    } else {
                      setSelectedDays([...selectedDays, dayOption]);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg ${
                    selectedDays.includes(dayOption)
                      ? "bg-[#21BBD5]"
                      : "bg-[#3A4857]"
                  }`}
                >
                  <Text
                    className={`${
                      selectedDays.includes(dayOption)
                        ? "text-white font-semibold"
                        : "text-gray-400"
                    } text-sm`}
                  >
                    {dayOption.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Total Capacity */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Toplam Kapasite (Kişi Sayısı)
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={capacity}
              onChangeText={setCapacity}
              placeholder="Örn: 15"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>

          {/* Current Capacity */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Mevcut Katılımcı
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={currentCapacity}
              onChangeText={setCurrentCapacity}
              placeholder="Örn: 12"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>

          {/* Spacer to push dropdown below visible content */}
          <View className="h-16" />
        </ScrollView>
      </View>
    </Modal>
  );
}
