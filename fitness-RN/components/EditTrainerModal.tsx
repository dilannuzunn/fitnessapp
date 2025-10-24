import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput as RNTextInput,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface Trainer {
  id?: number;
  name: string;
  phone?: string;
  email?: string;
  specialty: string;
  experience?: string;
  certification?: string;
  hourlyRate?: string;
  availability?: string[];
  bio?: string;
}

interface EditTrainerModalProps {
  visible: boolean;
  trainer: Trainer | null;
  onClose: () => void;
  onSave: (trainerData: Trainer) => void;
  onDelete?: (trainerId: number) => void;
}

export default function EditTrainerModal({
  visible,
  trainer,
  onClose,
  onSave,
  onDelete,
}: EditTrainerModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [experience, setExperience] = useState("");
  const [certification, setCertification] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [availability, setAvailability] = useState<string[]>([]);
  const [bio, setBio] = useState("");

  const specialties = [
    "Pilates & Mobility",
    "Kuvvet & Kondisyon",
    "Zumba & Cardio",
    "Yoga & Fitness",
    "Crossfit",
    "Boxing",
    "Yüzme",
    "Beslenme Danışmanlığı",
  ];

  const days = [
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
    "Pazar",
  ];

  useEffect(() => {
    if (trainer) {
      setName(trainer.name);
      setPhone(trainer.phone || "");
      setEmail(trainer.email || "");
      setSpecialty(trainer.specialty);
      setExperience(trainer.experience || "");
      setCertification(trainer.certification || "");
      setHourlyRate(trainer.hourlyRate || "");
      setAvailability(trainer.availability || []);
      setBio(trainer.bio || "");
    } else {
      // Yeni antrenör ekleme
      setName("");
      setPhone("");
      setEmail("");
      setSpecialty("");
      setExperience("");
      setCertification("");
      setHourlyRate("");
      setAvailability([]);
      setBio("");
    }
  }, [trainer]);

  const toggleAvailability = (day: string) => {
    setAvailability((prev) => {
      if (prev.includes(day)) {
        return prev.filter((d) => d !== day);
      } else {
        return [...prev, day];
      }
    });
  };

  const handleSave = useCallback(() => {
    const trainerData: Trainer = {
      id: trainer?.id,
      name,
      phone,
      email,
      specialty,
      experience,
      certification,
      hourlyRate,
      availability,
      bio,
    };
    onSave(trainerData);
    onClose();
  }, [
    name,
    phone,
    email,
    specialty,
    experience,
    certification,
    hourlyRate,
    availability,
    bio,
    trainer,
    onSave,
    onClose,
  ]);

  const handleDelete = useCallback(() => {
    if (trainer?.id && onDelete) {
      onDelete(trainer.id);
      onClose();
    }
  }, [trainer, onDelete, onClose]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View className="flex-1 bg-black bg-opacity-50 pt-16">
        <View className="flex-1 bg-[#2A2C38] rounded-t-3xl">
          {/* Header */}
          <View className="flex-row items-center justify-between p-6 border-b border-gray-600">
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-lg font-bold">
              {trainer ? "Antrenör Düzenle" : "Yeni Antrenör Ekle"}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 p-6"
            showsVerticalScrollIndicator={false}
          >
            {/* Kişisel Bilgiler */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Kişisel Bilgiler
              </Text>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Ad Soyad
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={name}
                  onChangeText={setName}
                  placeholder="Antrenör adı"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View className="flex-row mb-6 gap-3">
                <View className="flex-1">
                  <Text className="text-white text-base font-medium mb-2">
                    Telefon
                  </Text>
                  <RNTextInput
                    className="bg-[#3A4857] text-white p-4 rounded-xl"
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="0500 000 00 00"
                    keyboardType="phone-pad"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-white text-base font-medium mb-2">
                    Deneyim
                  </Text>
                  <RNTextInput
                    className="bg-[#3A4857] text-white p-4 rounded-xl"
                    value={experience}
                    onChangeText={setExperience}
                    placeholder="5 yıl"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  E-mail
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ornek@email.com"
                  keyboardType="email-address"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* Uzmanlık Alanı */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Uzmanlık Alanı
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {specialties.map((spec) => (
                    <TouchableOpacity
                      key={spec}
                      className={`px-4 py-2 rounded-full ${
                        specialty === spec ? "bg-[#21BBD5]" : "bg-[#3A4857]"
                      }`}
                      onPress={() => setSpecialty(spec)}
                    >
                      <Text
                        className={`text-sm ${
                          specialty === spec
                            ? "text-white font-medium"
                            : "text-gray-400"
                        }`}
                      >
                        {spec}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Sertifika ve Ücret */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Profesyonel Bilgiler
              </Text>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Sertifikalar
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={certification}
                  onChangeText={setCertification}
                  placeholder="Sertifika bilgileri"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Saatlik Ücret (₺)
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={hourlyRate}
                  onChangeText={setHourlyRate}
                  placeholder="250"
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* Çalışma Günleri */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Müsaitlik
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {days.map((day) => (
                  <TouchableOpacity
                    key={day}
                    className={`px-3 py-2 rounded-lg ${
                      availability.includes(day)
                        ? "bg-[#21BBD5]"
                        : "bg-[#3A4857]"
                    }`}
                    onPress={() => toggleAvailability(day)}
                  >
                    <Text
                      className={`text-sm ${
                        availability.includes(day)
                          ? "text-white font-medium"
                          : "text-gray-400"
                      }`}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            {/* Delete Button - only show if editing existing trainer */}
            {trainer && onDelete && (
              <TouchableOpacity
                className="bg-red-500 rounded-xl py-4 mb-6"
                onPress={handleDelete}
              >
                <Text className="text-white text-center font-semibold">
                  Antrenörü Sil
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
