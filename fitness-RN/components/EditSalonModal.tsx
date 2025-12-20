import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput as RNTextInput,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import { Ionicons } from "@expo/vector-icons";

interface Salon {
  id: number;
  name: string;
  address: string;
  phone: string;
  capacity: number;
  features: string[];
  description?: string;
  workingHoursStart?: string;
  workingHoursEnd?: string;
  website?: string;
  email?: string;
}

interface EditSalonModalProps {
  visible: boolean;
  salon: Salon | null;
  onClose: () => void;
  onSave: (salonData: Salon) => void;
}

const availableFeatures = [
  "Wi-Fi",
  "Duş",
  "Soyunma Odası",
  "Serbest Ağırlık",
  "Sauna",
  "Otopark",
  "Kafe",
  "Havuz",
  "Yüzme Havuzu",
  "Grup Dersleri",
];

export default function EditSalonModal({
  visible,
  salon,
  onClose,
  onSave,
}: EditSalonModalProps) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [capacity, setCapacity] = useState("");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [workingHoursStart, setWorkingHoursStart] = useState("");
  const [workingHoursEnd, setWorkingHoursEnd] = useState("");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (salon) {
      setName(salon.name);
      setAddress(salon.address);
      setPhone(salon.phone);
      setCapacity(salon.capacity.toString());
      setSelectedFeatures(salon.features || []);
      setDescription(salon.description || "");
      setWorkingHoursStart(salon.workingHoursStart || "");
      setWorkingHoursEnd(salon.workingHoursEnd || "");
      setWebsite(salon.website || "");
      setEmail(salon.email || "");
    }
  }, [salon]);

  const toggleFeature = (feature: string) => {
    setSelectedFeatures((prev) => {
      if (prev.includes(feature)) {
        return prev.filter((f) => f !== feature);
      } else {
        return [...prev, feature];
      }
    });
  };

  const handleSave = useCallback(() => {
    if (!name || !address || !phone || !capacity) {
      Alert.alert("Hata", "Lütfen zorunlu alanları doldurun");
      return;
    }

    const salonData: Salon = {
      id: salon!.id,
      name,
      address,
      phone,
      capacity: parseInt(capacity),
      features: selectedFeatures,
      description: description || undefined,
      workingHoursStart: workingHoursStart || undefined,
      workingHoursEnd: workingHoursEnd || undefined,
      website: website || undefined,
      email: email || undefined,
    };

    onSave(salonData);
    onClose();
  }, [
    name,
    address,
    phone,
    capacity,
    selectedFeatures,
    description,
    workingHoursStart,
    workingHoursEnd,
    website,
    email,
    salon,
    onSave,
    onClose,
  ]);

  if (!visible || !salon) return null;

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
          <Text className="text-white text-lg font-bold">Salon Düzenle</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6" showsVerticalScrollIndicator={false}>
          {/* Temel Bilgiler */}
          <View className="mb-6">
            <Text className="text-white text-lg font-bold mb-4">
              Temel Bilgiler
            </Text>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Salon Adı
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={name}
                onChangeText={setName}
                placeholder="Salon adı"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Adres
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={address}
                onChangeText={setAddress}
                placeholder="Salon adresi"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
              />
            </View>

            <PhoneNumberInput
              value={phone}
              onChangeText={setPhone}
              label="Telefon"
              showIcon={true}
            />

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Kapasite
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={capacity}
                onChangeText={(text) => {
                  // Sadece rakam girişine izin ver
                  if (/^\d*$/.test(text)) {
                    setCapacity(text);
                  }
                }}
                placeholder="Toplam kapasite"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                E-posta
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={email}
                onChangeText={setEmail}
                placeholder="salon@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Web Sitesi
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={website}
                onChangeText={setWebsite}
                placeholder="https://www.example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="url"
                autoCapitalize="none"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Açıklama
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={description}
                onChangeText={setDescription}
                placeholder="Salon hakkında açıklama"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-4">
                Çalışma Saatleri
              </Text>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm mb-2">Başlangıç</Text>
                  <RNTextInput
                    className="bg-[#3A4857] text-white p-4 rounded-xl text-center"
                    value={workingHoursStart}
                    onChangeText={setWorkingHoursStart}
                    placeholder="09:00"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm mb-2">Bitiş</Text>
                  <RNTextInput
                    className="bg-[#3A4857] text-white p-4 rounded-xl text-center"
                    value={workingHoursEnd}
                    onChangeText={setWorkingHoursEnd}
                    placeholder="22:00"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Özellikler */}
          <View className="mb-6">
            <Text className="text-white text-lg font-bold mb-4">
              Salon Özellikleri
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {availableFeatures.map((feature) => (
                <TouchableOpacity
                  key={feature}
                  className={`px-4 py-2 rounded-full ${
                    selectedFeatures.includes(feature)
                      ? "bg-[#21BBD5]"
                      : "bg-[#3A4857]"
                  }`}
                  onPress={() => toggleFeature(feature)}
                >
                  <Text
                    className={`text-sm ${
                      selectedFeatures.includes(feature)
                        ? "text-white font-medium"
                        : "text-gray-400"
                    }`}
                  >
                    {feature}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
