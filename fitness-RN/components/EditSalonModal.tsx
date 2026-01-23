import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput as RNTextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import EmailInput from "@/components/EmailInput";
import TimeInput from "@/components/TimeInput";
import { Ionicons } from "@expo/vector-icons";
import { validateEmail, validatePhoneNumber } from "@/utils/validationHelper";
import { salonService } from "@/services/admin/salonService";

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
  const [availableFeatures, setAvailableFeatures] = useState<string[]>([]);
  const [loadingFeatures, setLoadingFeatures] = useState(false);
  const [showAddFeatureModal, setShowAddFeatureModal] = useState(false);
  const [newFeature, setNewFeature] = useState("");

  // Özellikleri yükle
  useEffect(() => {
    if (visible) {
      loadAvailableFeatures();
    }
  }, [visible]);

  const loadAvailableFeatures = async () => {
    try {
      setLoadingFeatures(true);
      const features = await salonService.getAllOzellikler();
      setAvailableFeatures(features.map((f: any) => f.Ad));
    } catch (error) {
      console.error("Failed to load features:", error);
    } finally {
      setLoadingFeatures(false);
    }
  };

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

  const handleAddFeature = () => {
    if (!newFeature.trim()) {
      Alert.alert("Hata", "Lütfen özellik adı girin");
      return;
    }

    // Zaten var mı kontrol et
    if (availableFeatures.includes(newFeature.trim())) {
      Alert.alert("Hata", "Bu özellik zaten mevcut");
      return;
    }

    // Yeni özelliği listeye ekle ve seç
    setAvailableFeatures([...availableFeatures, newFeature.trim()]);
    setSelectedFeatures([...selectedFeatures, newFeature.trim()]);
    setNewFeature("");
    setShowAddFeatureModal(false);
    Alert.alert("Başarılı", "Yeni özellik eklendi");
  };

  const handleSave = useCallback(() => {
    if (!name || !address || !phone || !capacity) {
      Alert.alert("Hata", "Lütfen zorunlu alanları doldurun");
      return;
    }

    // Telefon validasyonu
    if (!validatePhoneNumber(phone.trim())) {
      Alert.alert("Hata", "Lütfen geçerli bir telefon numarası giriniz");
      return;
    }

    // Email validasyonu (eğer doldurulmuşsa)
    if (email && !validateEmail(email.trim())) {
      Alert.alert("Hata", "Lütfen geçerli bir e-posta adresi giriniz");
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

            <EmailInput
              value={email}
              onChangeText={setEmail}
              label="E-posta"
              placeholder="salon@example.com"
              showIcon={true}
              showValidation={true}
            />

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
                  <TimeInput
                    label="Başlangıç"
                    value={workingHoursStart}
                    onChangeText={setWorkingHoursStart}
                    placeholder="09:00"
                  />
                </View>
                <View className="flex-1">
                  <TimeInput
                    label="Bitiş"
                    value={workingHoursEnd}
                    onChangeText={setWorkingHoursEnd}
                    placeholder="22:00"
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Özellikler */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-lg font-bold">
                Salon Özellikleri
              </Text>
              <TouchableOpacity
                className="bg-[#21BBD5] px-3 py-2 rounded-lg flex-row items-center gap-2"
                onPress={() => setShowAddFeatureModal(true)}
              >
                <Ionicons name="add" size={16} color="white" />
                <Text className="text-white text-sm font-medium">Ekle</Text>
              </TouchableOpacity>
            </View>

            {loadingFeatures ? (
              <ActivityIndicator color="#21BBD5" size="large" />
            ) : (
              <View className="flex-row flex-wrap gap-2">
                {availableFeatures.length > 0 ? (
                  availableFeatures.map((feature) => (
                    <TouchableOpacity
                      key={feature}
                      className={`px-4 py-2 rounded-full flex-row items-center gap-2 ${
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
                      {selectedFeatures.includes(feature) && (
                        <Ionicons name="checkmark" size={14} color="white" />
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text className="text-gray-500 italic">
                    Özellik bulunmamaktadır.
                  </Text>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Yeni Özellik Ekleme Modal'ı */}
      <Modal
        visible={showAddFeatureModal}
        animationType="slide"
        presentationStyle="pageSheet"
        transparent={true}
      >
        <View className="flex-1 bg-black/50 items-center justify-center px-4">
          <View className="bg-[#3A4857] rounded-2xl p-6 w-full max-w-xs">
            <Text className="text-white text-lg font-bold mb-4">
              Yeni Özellik Ekle
            </Text>

            <RNTextInput
              className="bg-[#2A2C38] text-white p-4 rounded-xl mb-6 border border-[#4A5568]"
              value={newFeature}
              onChangeText={setNewFeature}
              placeholder="Özellik adı (örn: Yoga Alanı)"
              placeholderTextColor="#9CA3AF"
            />

            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 bg-[#4A5568] py-3 rounded-lg"
                onPress={() => {
                  setShowAddFeatureModal(false);
                  setNewFeature("");
                }}
              >
                <Text className="text-white text-center font-medium">
                  İptal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className={`flex-1 py-3 rounded-lg flex-row items-center justify-center gap-2 ${"bg-[#21BBD5]"}`}
                onPress={handleAddFeature}
              >
                <>
                  <Ionicons name="add" size={16} color="white" />
                  <Text className="text-white text-center font-medium">
                    Ekle
                  </Text>
                </>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Modal>
  );
}
