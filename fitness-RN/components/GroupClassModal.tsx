import React, { useState, useEffect } from "react";
import {
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput as RNTextInput,
} from "react-native";
import { Text } from "@/components/Text";
import TimeInput from "@/components/TimeInput";
import SimpleDropdown from "@/components/SimpleDropdown";
import { useTrainerStore } from "@/store/trainerStore";
import { Ionicons } from "@expo/vector-icons";
import { type GroupClass } from "@/services/admin/dersService";
import { trainerService } from "@/services/admin/antrenorService";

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
  const { trainers } = useTrainerStore();

  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [capacity, setCapacity] = useState("");
  const [currentCapacity, setCurrentCapacity] = useState("");
  const [instructor, setInstructor] = useState("");
  const [trainerId, setTrainerId] = useState<number | null>(null);
  const [availableDays, setAvailableDays] = useState<string[]>([]);

  useEffect(() => {
    if (editingClass) {
      setName(editingClass.name);
      setStartTime(editingClass.startTime);
      setEndTime(editingClass.endTime);
      setSelectedDays(editingClass.days || []);
      setCapacity(editingClass.capacity.toString());
      setCurrentCapacity(editingClass.currentCapacity.toString());
      setInstructor(editingClass.instructor);
      setTrainerId(editingClass.trainerId || null);
      if (editingClass.trainerId) {
        trainerService
          .getTrainerDays(editingClass.trainerId, [])
          .then((days) => setAvailableDays(days))
          .catch(() => setAvailableDays([]));
      }
    } else {
      // Reset form for new class
      setName("");
      setStartTime("");
      setEndTime("");
      setSelectedDays([]);
      setCapacity("");
      setCurrentCapacity("");
      setInstructor("");
      setTrainerId(null);
      setAvailableDays([]); // 🔽 reset
    }
  }, [editingClass, visible]);

  const handleSave = () => {
    if (
      !name ||
      !startTime ||
      !endTime ||
      selectedDays.length === 0 ||
      !capacity ||
      !currentCapacity ||
      !instructor ||
      trainerId === null
    ) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun ve eğitmen seçin");
      return;
    }
    // BACKEND DTO FORMAT
    const dto = {
      DersIsmi: name,
      Tarih: new Date(),
      MaxKatilimci: parseInt(capacity),
      Aciklama: "",
      AntrenorId: trainerId,

      Gunler: selectedDays.map((day) => ({
        Gun: day,
        BaslangicSaati: startTime,
        BitisSaati: endTime,
      })),
    };

    // edit mi yeni mi
    if (editingClass) {
      onSave({
        ...dto,
        GrupDersId: editingClass.id,
      } as any);
    } else {
      onSave(dto as any);
    }

    onClose();
  };

  useEffect(() => {
    console.log("TRAINER ID:", trainerId);
    console.log("AVAILABLE DAYS:", availableDays);
  }, [trainerId, availableDays]);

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
              options={trainers.map((t) => ({
                id: t.id,
                name: t.name,
              }))}
              selectedValue={instructor}
              onSelect={async (option) => {
                setInstructor(option.name);

                const id = Number(option.id);
                setTrainerId(id);

                // önce eski seçimleri temizle
                setSelectedDays([]);
                setAvailableDays([]);

                try {
                  const days = await trainerService.getTrainerDays(id, []);
                  setAvailableDays(days);
                } catch (error) {
                  console.log("Antrenör günleri alınamadı", error);
                  setAvailableDays([]);
                }
              }}
              label="Eğitmen"
              placeholder="Eğitmen seçiniz"
              searchEnabled={true}
            />
          </View>

          {/* Days Picker - Multiple selection */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-3">
              Günler
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {days.map((dayOption) => {
                const isAvailable = availableDays.includes(dayOption);
                const isSelected = selectedDays.includes(dayOption);
                return (
                  <TouchableOpacity
                    key={dayOption}
                    disabled={!isAvailable}
                    onPress={() => {
                      if (!isAvailable) return;
                      if (isSelected) {
                        setSelectedDays(
                          selectedDays.filter((d) => d !== dayOption)
                        );
                      } else {
                        setSelectedDays([...selectedDays, dayOption]);
                      }
                    }}
                    className={`px-4 py-2 rounded-lg ${
                      isAvailable
                        ? isSelected
                          ? "bg-[#21BBD5]"
                          : "bg-[#3A4857]"
                        : "bg-gray-700 opacity-50"
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        isAvailable
                          ? isSelected
                            ? "text-white font-semibold"
                            : "text-gray-400"
                          : "text-gray-500"
                      }`}
                    >
                      {dayOption.slice(0, 3)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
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
