import React, { useState, useEffect } from "react";
import {
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import SimpleDropdown from "@/components/SimpleDropdown";
import LessonSlotsInput from "@/components/LessonSlotsInput";
import { Ionicons } from "@expo/vector-icons";
import { useTrainerStore } from "@/store/trainerStore";
import { useMemberStore } from "@/store/memberStore";
import { type PrivateLessonResponse as PrivateLesson } from "@/services/admin/randevuService";
import { validatePhoneNumber } from "@/utils/validationHelper";

interface LessonSlot {
  date: string;
  time: string;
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
  const { trainers } = useTrainerStore();
  const { members } = useMemberStore();

  const [memberName, setMemberName] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [trainerName, setTrainerName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [monthlyHours, setMonthlyHours] = useState(0);
  const [lessonSlots, setLessonSlots] = useState<LessonSlot[]>([]);

  // Aynı isimde birden fazla üye varsa onları burada tutacağız
  const [duplicateMembers, setDuplicateMembers] = useState<any[]>([]);

  // useEffect to sync form fields when editingLesson changes
  useEffect(() => {
    if (editingLesson) {
      // Edit mode: populate fields with existing lesson data
      setMemberName(editingLesson.member || "");
      setMemberPhone(editingLesson.memberPhone || "");
      setTrainerName(editingLesson.trainer || "");
      setRoomNumber(editingLesson.room || "");
      // For editing, we show single lesson - initialize one slot
      setLessonSlots([
        { date: editingLesson.date || "", time: editingLesson.time || "" },
      ]);
      setMonthlyHours(0);
      setDuplicateMembers([]); // Edit modunda çakışma kontrolünü sıfırla
    } else {
      // Create mode: reset all fields to empty
      resetForm();
    }
  }, [editingLesson, visible]); // trainers dependency kaldırıldı, loop oluşmaması için

  const resetForm = () => {
    setMemberName("");
    setMemberPhone("");
    setTrainerName("");
    setRoomNumber("");
    setMonthlyHours(0);
    setLessonSlots([]);
    setDuplicateMembers([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = () => {
    if (!memberName.trim() || !trainerName.trim() || !roomNumber.trim()) {
      Alert.alert("Hata", "Lütfen tüm zorunlu alanları doldurun");
      return;
    }

    // Telefon validasyonu (eğer doldurulmuşsa)
    if (memberPhone.trim() && !validatePhoneNumber(memberPhone.trim())) {
      Alert.alert("Hata", "Lütfen geçerli bir telefon numarası giriniz");
      return;
    }

    // For editing, save single slot
    if (editingLesson) {
      if (!lessonSlots[0]?.date.trim() || !lessonSlots[0]?.time.trim()) {
        return;
      }

      const lessonData = {
        date: lessonSlots[0].date.trim(),
        time: lessonSlots[0].time.trim(),
        room: roomNumber.trim(),
        member: memberName.trim(),
        memberPhone: memberPhone.trim() || undefined,
        trainer: trainerName.trim(),
        status: "Planlandı" as const,
      };

      onSave(lessonData);
      handleClose();
    } else {
      // For new lessons, save first slot
      if (!lessonSlots[0]?.date.trim() || !lessonSlots[0]?.time.trim()) {
        return;
      }

      const lessonData = {
        date: lessonSlots[0].date.trim(),
        time: lessonSlots[0].time.trim(),
        room: roomNumber.trim(),
        member: memberName.trim(),
        memberPhone: memberPhone.trim() || undefined,
        trainer: trainerName.trim(),
        status: "Planlandı" as const,
      };

      onSave(lessonData);
      handleClose();
    }
  };

  const activeTrainer = trainers.find(
    (t) => `${t.Ad} ${t.Soyad}` === trainerName,
  );
  const trainerMonthlyHours = 0;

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
          nestedScrollEnabled={true}
        >
          {/* Member Section */}
          <View className="mb-6">
            <Text className="text-white text-lg font-semibold mb-4">
              Üye Bilgileri
            </Text>

            <SimpleDropdown
              options={members.map((m) => ({
                id: m.Id || 0,
                name: `${m.Ad} ${m.Soyad}`,
                phone: m.Telefon, // Yedek bilgi olarak tutuyoruz
              }))}
              selectedValue={memberName}
              onSelect={(option) => {
                const selectedName = option.name;
                setMemberName(selectedName);

                // --- İSİM ÇAKIŞMA KONTROLÜ ---
                // Seçilen isimle eşleşen tüm üyeleri bul
                const matches = members.filter(
                  (m) => `${m.Ad} ${m.Soyad}` === selectedName,
                );

                if (matches.length > 1) {
                  // Aynı isimde birden fazla kişi var
                  console.log(
                    `Aynı isimde ${matches.length} kişi bulundu. Telefon seçimi açılıyor.`,
                  );
                  setDuplicateMembers(matches);
                  setMemberPhone(""); // Telefonu sıfırla ki kullanıcı seçsin
                } else if (matches.length === 1) {
                  // Tek bir kişi var, direkt doldur
                  setDuplicateMembers([]);
                  setMemberPhone(matches[0].Telefon);
                } else {
                  // Hiç kimse bulunamadı (nadir durum)
                  setDuplicateMembers([]);
                  setMemberPhone("");
                }
              }}
              label="Üye Adı"
              placeholder="Üye seçiniz"
              searchEnabled={true}
            />

            {/* TELEFON ALANI (Dinamik) */}
            {duplicateMembers.length > 1 ? (
              // Durum 1: Aynı isimde çok kişi var -> DROPDOWN GÖSTER
              <View className="mt-2">
                <View className="bg-yellow-500/10 border border-yellow-500/30 p-3 rounded-lg mb-2">
                  <Text className="text-yellow-500 text-xs">
                    ⚠️ "{memberName}" isminde {duplicateMembers.length} farklı
                    üye bulundu. Lütfen doğru üyeyi telefon numarasından
                    seçiniz.
                  </Text>
                </View>
                <SimpleDropdown
                  options={duplicateMembers.map((m) => ({
                    id: m.UyeId || 0,
                    name: m.Telefon, // Dropdown'da telefon görünecek
                  }))}
                  selectedValue={memberPhone}
                  onSelect={(option) => setMemberPhone(option.name)}
                  label="Telefon Numarası (Seçiniz)"
                  placeholder="Numara seçiniz..."
                />
              </View>
            ) : (
              // Durum 2: Tek kişi var veya seçim yok -> NORMAL INPUT GÖSTER
              <PhoneNumberInput
                value={memberPhone}
                onChangeText={setMemberPhone}
                label="Telefon Numarası"
              />
            )}
          </View>

          {/* Trainer Section */}
          <View className="mb-6">
            <Text className="text-white text-lg font-semibold mb-4">
              Antrenör Bilgileri
            </Text>

            <SimpleDropdown
              options={trainers.map((t) => ({
                id: t.id,
                name: `${t.Ad} ${t.Soyad}`,
                monthlyPrivateLessonHours: 0,
              }))}
              selectedValue={trainerName}
              onSelect={(option) => {
                setTrainerName(option.name);
                setMonthlyHours(0);
                if (editingLesson) {
                  setLessonSlots([lessonSlots[0] || { date: "", time: "" }]);
                } else {
                  setLessonSlots([{ date: "", time: "" }]);
                }
              }}
              label="Antrenör"
              placeholder="Antrenör seçiniz"
              searchEnabled={true}
            />

            {trainerName && trainerMonthlyHours > 0 && (
              <View className="bg-[#21BBD5]/10 rounded-lg p-3 mt-3 border border-[#21BBD5]/30">
                <Text className="text-[#21BBD5] text-sm font-semibold">
                  {trainerMonthlyHours} saatlik özel ders kapasitesi
                </Text>
              </View>
            )}
          </View>

          {/* Lesson Details Section */}
          <View className="mb-6">
            <Text className="text-white text-lg font-semibold mb-4">
              Ders Detayları
            </Text>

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

          {/* Lesson Slots */}
          {trainerName && (
            <LessonSlotsInput
              monthlyHours={monthlyHours}
              lessonSlots={lessonSlots}
              onSlotsChange={setLessonSlots}
            />
          )}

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
                  {editingLesson
                    ? "Düzenlediğiniz ders güncellenecektir."
                    : "Yeni ders 'Planlandı' durumunda oluşturulacaktır. Antrenör onayladıktan sonra durum 'Onaylandı' olarak değişecektir."}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
