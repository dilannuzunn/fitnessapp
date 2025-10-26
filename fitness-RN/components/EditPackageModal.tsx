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
}

interface EditPackageModalProps {
  visible: boolean;
  package: Package | null;
  availableFeatures: string[];
  onClose: () => void;
  onSave: (packageData: any) => void;
}

export default function EditPackageModal({
  visible,
  package: pkg,
  availableFeatures,
  onClose,
  onSave,
}: EditPackageModalProps) {
  const [editName, setEditName] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editFeatures, setEditFeatures] = useState<string[]>([]);

  useEffect(() => {
    if (pkg) {
      setEditName(pkg.name);
      setEditDuration(pkg.duration.replace(" Ay", ""));
      setEditPrice(pkg.price.toString());
      setEditFeatures([...pkg.features]);
    }
  }, [pkg]);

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
    if (pkg) {
      onSave({
        id: pkg.id,
        name: editName,
        duration: `${editDuration} Ay`,
        price: parseInt(editPrice),
        features: editFeatures,
        isPopular: pkg.isPopular,
      });
    }
    onClose();
  }, [editName, editDuration, editPrice, editFeatures, pkg, onSave, onClose]);

  if (!visible || !pkg) return null;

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
          <Text className="text-white text-lg font-bold">Paket Düzenle</Text>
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
                onChangeText={setEditDuration}
                placeholder="Süre"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
            <View className="flex-1">
              <Text className="text-white text-base font-medium mb-2">
                Fiyat (₺/ay)
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={editPrice}
                onChangeText={setEditPrice}
                placeholder="Fiyat"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-3">
              Paket Özellikleri
            </Text>
            <View className="max-h-40">
              <ScrollView showsVerticalScrollIndicator={false}>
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
