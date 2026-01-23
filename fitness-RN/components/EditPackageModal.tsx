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

  useEffect(() => {
    if (pkg && !isNew) {
      setEditName(pkg.name);
      // Duration'dan sadece sayıyı çıkar (örn: "3 Ay" -> "3", "3 ay" -> "3", "3" -> "3")
      const durationMatch = pkg.duration.match(/\d+/);
      setEditDuration(durationMatch ? durationMatch[0] : "");
      setEditPrice(pkg.price.toString());
      // ozelDersSaati varsa string'e çevir, yoksa boş string bırak
      setEditOzelDersSaati(
        pkg.ozelDersSaati != null ? pkg.ozelDersSaati.toString() : "",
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
  }, [pkg, isNew, visible]);

  const toggleFeature = useCallback((feature: string) => {
    setEditFeatures((prev) => {
      if (prev.includes(feature)) {
        return prev.filter((f) => f !== feature);
      } else {
        return [...prev, feature];
      }
    });
  }, []);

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
          {editFeatures.includes("Özel Ders İmkanı") && (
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
            <Text className="text-white text-base font-medium mb-3">
              Paket Özellikleri
            </Text>
            <View
              className="bg-[#1F2937] rounded-xl p-2"
              style={{ height: 280 }}
            >
              <ScrollView
                showsVerticalScrollIndicator={true}
                persistentScrollbar={true}
                style={{ flex: 1 }}
              >
                {availableFeatures.map((feature, index) => {
                  const isSelected = editFeatures.includes(feature);
                  return (
                    <TouchableOpacity
                      key={index}
                      className="flex-row items-center p-3 rounded-lg mb-2 bg-[#3A4857]"
                      onPress={() => toggleFeature(feature)}
                    >
                      <Ionicons
                        name={
                          isSelected ? "checkmark-circle" : "ellipse-outline"
                        }
                        size={20}
                        color={isSelected ? "#21BBD5" : "#9CA3AF"}
                      />
                      <Text className="ml-3 flex-1 text-white">{feature}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
