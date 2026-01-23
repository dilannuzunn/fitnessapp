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
import { useSalonStore } from "@/store/salonStore";
import { Ionicons } from "@expo/vector-icons";
import { type GroupClass } from "@/services/admin/dersService";
import { trainerService } from "@/services/admin/antrenorService";

interface GroupClassModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (groupClass: Omit<GroupClass, "id"> | GroupClass) => void;
  onDelete?: (id: number) => void;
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
  onDelete,
  editingClass,
}: GroupClassModalProps) {
  const { trainers } = useTrainerStore();
  const { salons } = useSalonStore();

  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [capacity, setCapacity] = useState("");
  const [instructor, setInstructor] = useState("");
  const [trainerId, setTrainerId] = useState<number | null>(null);
  const [availableDays, setAvailableDays] = useState<string[]>([]);

  // Validasyon hata mesajları
  const [startTimeError, setStartTimeError] = useState("");
  const [endTimeError, setEndTimeError] = useState("");

  useEffect(() => {
    if (editingClass && visible) {
      setName(editingClass.name);
      setStartTime(editingClass.startTime);
      setEndTime(editingClass.endTime);
      setSelectedDays(editingClass.days || []);
      setCapacity(editingClass.capacity.toString());

      // Antrenör bilgisini yükle
      const trainerId = editingClass.trainerId;
      if (trainerId) {
        setTrainerId(trainerId);
        // Trainer store'dan antrenör adını bul
        const trainer = trainers.find((t) => t.id === trainerId);
        if (trainer) {
          setInstructor(trainer.name);
        }

        // Antrenörün müsait günlerini yükle - önce store'dan kontrol et
        const trainerFromStore = trainers.find((t) => t.id === trainerId);
        if (
          trainerFromStore?.availability &&
          trainerFromStore.availability.length > 0
        ) {
          console.log(
            "Using trainer days from store (edit mode):",
            trainerFromStore.availability,
          );
          setAvailableDays(trainerFromStore.availability);
        } else {
          trainerService
            .getTrainerDays(trainerId, [])
            .then((days) => {
              console.log("Got days from backend (edit mode):", days);
              setAvailableDays(days);
            })
            .catch((error) => {
              console.error("Error loading trainer days:", error);
              setAvailableDays([]);
            });
        }
      } else {
        setTrainerId(null);
        setInstructor("");
        setAvailableDays([]);
      }
    } else if (!editingClass && visible) {
      // Reset form for new class
      setName("");
      setStartTime("");
      setEndTime("");
      setSelectedDays([]);
      setCapacity("");
      setInstructor("");
      setTrainerId(null);
      setAvailableDays([]);
      setStartTimeError("");
      setEndTimeError("");
    }
  }, [editingClass, visible, trainers]);

  // Başlangıç saati değişince validasyon yap
  useEffect(() => {
    if (startTime && salons.length > 0) {
      const salonMinHour = parseInt(salons[0].CalismaSaatiBas.split(":")[0]);
      const salonMinMinute = parseInt(salons[0].CalismaSaatiBas.split(":")[1]);
      const startHour = parseInt(startTime.split(":")[0]);
      const startMinute = parseInt(startTime.split(":")[1]);

      // Salon açılış saatinden öncesi seçildi mi kontrol et
      if (
        startHour < salonMinHour ||
        (startHour === salonMinHour && startMinute < salonMinMinute)
      ) {
        setStartTimeError(
          `Lütfen ${salons[0].CalismaSaatiBas} sonra bir saat seçiniz`,
        );
      } else {
        setStartTimeError("");
      }

      // Bitiş saati uyarısını kontrol et
      if (endTime) {
        validateEndTime(startTime, endTime);
      }
    }
  }, [startTime, salons]);

  // Bitiş saati değişince validasyon yap
  useEffect(() => {
    if (endTime && startTime && salons.length > 0) {
      validateEndTime(startTime, endTime);
    }
  }, [endTime, salons]);

  const validateEndTime = (start: string, end: string) => {
    // CalismaSaatiBit formatı "09.00.00" veya "21:00:00" olabilir
    const capanisFormatter = salons[0].CalismaSaatiBit.includes(".")
      ? salons[0].CalismaSaatiBit.split(".")
      : salons[0].CalismaSaatiBit.split(":");

    const salonMaxHour = parseInt(capanisFormatter[0]);
    const salonMaxMinute = parseInt(capanisFormatter[1]);
    const endHour = parseInt(end.split(":")[0]);
    const endMinute = parseInt(end.split(":")[1]);
    const startHour = parseInt(start.split(":")[0]);
    const startMinute = parseInt(start.split(":")[1]);

    // Bitiş saati başlangıç saatinden sonra mı?
    if (
      endHour < startHour ||
      (endHour === startHour && endMinute <= startMinute)
    ) {
      setEndTimeError("Bitiş saati başlangıç saatinden sonra olmalıdır");
    }
    // Bitiş saati salon kapanışından önce mi?
    else if (
      endHour > salonMaxHour ||
      (endHour === salonMaxHour && endMinute > salonMaxMinute)
    ) {
      setEndTimeError(
        `Bitiş saati salonun kapanış saatinden (${salons[0].CalismaSaatiBit}) önce olmalıdır`,
      );
    } else {
      setEndTimeError("");
    }
  };

  const handleSave = () => {
    if (
      !name ||
      !startTime ||
      !endTime ||
      selectedDays.length === 0 ||
      !capacity ||
      !instructor ||
      trainerId === null
    ) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun ve eğitmen seçin");
      return;
    }

    // Validasyon hataları kontrol et
    if (startTimeError || endTimeError) {
      Alert.alert(
        "Hata",
        startTimeError || endTimeError || "Lütfen saat alanlarını kontrol edin",
      );
      return;
    }

    // Frontend formatı - GroupClass interface'ine uygun
    const classData = {
      name,
      startTime,
      endTime,
      time: `${startTime} - ${endTime}`,
      days: selectedDays,
      capacity: parseInt(capacity),
      currentCapacity: editingClass?.currentCapacity || 0,
      instructor,
      trainerId,
      status: "Düzenle" as const,
      ...(editingClass && { id: editingClass.id }),
    };

    onSave(classData as any);
    onClose();
  };

  const handleDelete = () => {
    if (!editingClass?.id || !onDelete) return;

    Alert.alert(
      "Dersi Sil",
      "Bu grup dersini silmek istediğinizden emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: () => {
            onDelete(editingClass.id);
            onClose();
          },
        },
      ],
    );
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
            {startTimeError && (
              <Text className="text-red-500 text-sm mt-2">
                {startTimeError}
              </Text>
            )}
          </View>

          {/* End Time */}
          <View className="mb-6">
            <TimeInput
              value={endTime}
              onChangeText={setEndTime}
              label="Bitiş Saati"
            />
            {endTimeError && (
              <Text className="text-red-500 text-sm mt-2">{endTimeError}</Text>
            )}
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
                  // Önce store'dan kontrol et
                  const trainerFromStore = trainers.find((t) => t.id === id);
                  if (
                    trainerFromStore?.availability &&
                    trainerFromStore.availability.length > 0
                  ) {
                    console.log(
                      "Using trainer days from store:",
                      trainerFromStore.availability,
                    );
                    setAvailableDays(trainerFromStore.availability);
                  } else {
                    console.log("Antrenörün çalışma günü bulunmamaktadır.");
                    setAvailableDays([]);
                  }
                } catch (error) {
                  console.error("Antrenör günleri alınamadı", error);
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
                          selectedDays.filter((d) => d !== dayOption),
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

          {/* Delete Button - only show if editing */}
          {editingClass && onDelete && (
            <TouchableOpacity
              className="bg-red-500 rounded-xl py-4 mb-6"
              onPress={handleDelete}
            >
              <Text className="text-white text-center font-semibold">
                Dersi Sil
              </Text>
            </TouchableOpacity>
          )}

          {/* Spacer to push dropdown below visible content */}
          <View className="h-16" />
        </ScrollView>
      </View>
    </Modal>
  );
}
