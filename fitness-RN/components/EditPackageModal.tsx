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

interface Package {
  id: number;
  name: string;
  duration: string;
  price: number;
  features: string[];
  isPopular: boolean;
  ozelDersSaati?: number;
}

interface EditPackageModalProps {
  visible: boolean;
  package: Package | null;
  availableFeatures: string[];
  onClose: () => void;
  onSave: (packageData: any) => void;
  isNew?: boolean;
}

export default function EditPackageModal({
  visible,
  package: pkg,
  availableFeatures,
  onClose,
  onSave,
  isNew = false,
}: EditPackageModalProps) {
  const [editName, setEditName] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editOzelDersSaati, setEditOzelDersSaati] = useState("");
  const [editFeatures, setEditFeatures] = useState<string[]>([]);
  const [isPopular, setIsPopular] = useState(false);
  const [showFeatureDropdown, setShowFeatureDropdown] = useState(false);

  useEffect(() => {
    if (pkg && !isNew) {
      setEditName(pkg.name);
      // Duration'dan sadece sayıyı çıkar (örn: "3 Ay" -> "3", "3 ay" -> "3", "3" -> "3")
      const durationMatch = pkg.duration.match(/\d+/);
      setEditDuration(durationMatch ? durationMatch[0] : "");
      setEditPrice(pkg.price.toString());
      // ozelDersSaati varsa ve 0 değilse string'e çevir, yoksa boş string bırak
      setEditOzelDersSaati(
        pkg.ozelDersSaati && pkg.ozelDersSaati > 0
          ? pkg.ozelDersSaati.toString()
          : "",
      );
      setEditFeatures([...pkg.features]);
      setIsPopular(pkg.isPopular);
    } else if (isNew) {
      // Yeni paket için form temizle
      setEditName("");
      setEditDuration("");
      setEditPrice("");
      setEditOzelDersSaati("");
      setEditFeatures([]);
      setIsPopular(false);
    }
    setShowFeatureDropdown(false);
  }, [pkg, isNew, visible]);

  const handleSave = useCallback(() => {
    // Sürevi gün cinsinden hesapla
    const durationNum = parseInt(editDuration) || 1;
    const durationInDays = durationNum * 30; // Ay -> Gün (1 Ay = 30 gün)

    if (isNew) {
      // Yeni paket ekle
      onSave({
        id: Date.now(), // Geçici ID
        name: editName,
        duration: `${editDuration} Ay`,
        durationInDays: durationInDays,
        price: parseInt(editPrice),
        ozelDersSaati: parseInt(editOzelDersSaati) || 0,
        features: editFeatures,
        isPopular: isPopular,
      });
    } else if (pkg) {
      // Mevcut paket güncelle
      onSave({
        id: pkg.id,
        name: editName,
        duration: `${editDuration} Ay`,
        durationInDays: durationInDays,
        price: parseInt(editPrice),
        ozelDersSaati: parseInt(editOzelDersSaati) || 0,
        features: editFeatures,
        isPopular: isPopular,
      });
    }
    onClose();
  }, [
    editName,
    editDuration,
    editPrice,
    editOzelDersSaati,
    editFeatures,
    pkg,
    onSave,
    onClose,
    isNew,
    isPopular,
  ]);

  if (!visible || (!pkg && !isNew)) return null;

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
            {isNew ? "Yeni Paket Ekle" : "Paket Düzenle"}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6" showsVerticalScrollIndicator={false}>
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Paket Adı
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={editName}
              onChangeText={setEditName}
              placeholder="Paket adı"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <View className="flex-row mb-6 gap-3">
            <View className="flex-1">
              <Text className="text-white text-base font-medium mb-2">
                Süre (Ay)
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={editDuration}
                onChangeText={(text) => {
                  // Sadece rakam girişine izin ver
                  if (/^\d*$/.test(text)) {
                    setEditDuration(text);
                  }
                }}
                placeholder="Süre"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
            <View className="flex-1">
              <Text className="text-white text-base font-medium mb-2">
                Fiyat (₺)
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={editPrice}
                onChangeText={(text) => {
                  // Sadece rakam girişine izin ver
                  if (/^\d*$/.test(text)) {
                    setEditPrice(text);
                  }
                }}
                placeholder="Fiyat"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>
          {editFeatures.some((f) => f.toLowerCase().includes("özel ders")) && (
            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Özel Ders Saati
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={editOzelDersSaati}
                onChangeText={(text) => {
                  // Sadece rakam girişine izin ver
                  if (/^\d*$/.test(text)) {
                    setEditOzelDersSaati(text);
                  }
                }}
                placeholder="Kaç saat (örn: 4)"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          )}
          <View className="mb-6">
            <TouchableOpacity
              className="flex-row items-center p-4 bg-[#3A4857] rounded-xl"
              onPress={() => setIsPopular(!isPopular)}
            >
              <Ionicons
                name={isPopular ? "checkbox" : "checkbox-outline"}
                size={20}
                color="#21BBD5"
              />
              <Text className="ml-3 text-white font-medium">
                Popüler Paket Olarak İşaretle
              </Text>
            </TouchableOpacity>
          </View>
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-white text-base font-medium">
                Paket Özellikleri
              </Text>
              <View className="bg-[#21BBD5]/30 px-3 py-1 rounded-full">
                <Text className="text-[#21BBD5] text-xs font-semibold">
                  {editFeatures.length} seçildi
                </Text>
              </View>
            </View>

            {/* Dropdown Menü */}
            <View className="mb-4">
              <TouchableOpacity
                className="flex-row items-center justify-between bg-[#3A4857] border border-[#4A5867] rounded-lg p-4"
                onPress={() => setShowFeatureDropdown(!showFeatureDropdown)}
              >
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm">
                    {editFeatures.length > 0 && availableFeatures.length > 0
                      ? "Daha fazla özellik ekle"
                      : availableFeatures.length > 0
                        ? "Özellik seç"
                        : "Mevcut özellik yok"}
                  </Text>
                </View>
                <Ionicons
                  name={showFeatureDropdown ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#21BBD5"
                />
              </TouchableOpacity>

              {/* Dropdown İçeriği */}
              {showFeatureDropdown && (
                <View className="bg-[#3A4857] border border-[#4A5867] border-t-0 rounded-b-lg mt-0 max-h-80 overflow-hidden">
                  <ScrollView scrollEnabled={true} nestedScrollEnabled={true}>
                    {availableFeatures.length > 0 ? (
                      availableFeatures.map((feature, index) => {
                        const isSelected = editFeatures.includes(feature);
                        return (
                          <TouchableOpacity
                            key={index}
                            className={`flex-row items-center p-4 border-b border-[#2A3847] ${
                              isSelected ? "bg-[#21BBD5]/10" : ""
                            }`}
                            onPress={() => {
                              if (isSelected) {
                                setEditFeatures((prev) =>
                                  prev.filter((f) => f !== feature),
                                );
                              } else {
                                setEditFeatures((prev) => [...prev, feature]);
                              }
                            }}
                          >
                            <Ionicons
                              name={
                                isSelected ? "checkbox" : "checkbox-outline"
                              }
                              size={20}
                              color={isSelected ? "#21BBD5" : "#9CA3AF"}
                            />
                            <Text
                              className={`ml-3 flex-1 ${
                                isSelected
                                  ? "text-[#21BBD5] font-medium"
                                  : "text-gray-400"
                              }`}
                            >
                              {feature}
                            </Text>
                            {isSelected && (
                              <Ionicons
                                name="checkmark"
                                size={16}
                                color="#21BBD5"
                              />
                            )}
                          </TouchableOpacity>
                        );
                      })
                    ) : (
                      <View className="p-4">
                        <Text className="text-gray-400 text-center">
                          Mevcut özellik yok
                        </Text>
                      </View>
                    )}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Seçili özellikler - Chip tasarımı */}
            {editFeatures.length > 0 && (
              <View className="mb-4">
                <View className="flex-row flex-wrap gap-2">
                  {editFeatures.map((feature, index) => (
                    <View
                      key={index}
                      className="flex-row items-center bg-[#21BBD5]/20 border border-[#21BBD5] rounded-full px-3 py-2"
                    >
                      <Text
                        className="text-[#21BBD5] text-sm font-medium"
                        numberOfLines={1}
                      >
                        {feature}
                      </Text>
                      <TouchableOpacity
                        className="ml-2 p-1"
                        onPress={() =>
                          setEditFeatures((prev) =>
                            prev.filter((f) => f !== feature),
                          )
                        }
                      >
                        <Ionicons
                          name="close-circle"
                          size={16}
                          color="#21BBD5"
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
