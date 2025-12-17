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

interface Campaign {
  id: number;
  title: string;
  description: string;
  entryThreshold: number; // Kaç giriş yapıldığında ödül aktif olur
  bonusMonths: number; // Kaç ay bonus verilecek
  startDate: string;
  endDate: string;
  isActive: boolean;
}

interface CampaignModalProps {
  visible: boolean;
  campaign: Campaign | null;
  onClose: () => void;
  onSave: (campaign: Campaign) => void;
}

export default function CampaignModal({
  visible,
  campaign,
  onClose,
  onSave,
}: CampaignModalProps) {
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editEntryThreshold, setEditEntryThreshold] = useState("");
  const [editBonusMonths, setEditBonusMonths] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (campaign) {
      setEditTitle(campaign.title);
      setEditDescription(campaign.description);
      setEditEntryThreshold(campaign.entryThreshold.toString());
      setEditBonusMonths(campaign.bonusMonths.toString());
      setEditStartDate(campaign.startDate);
      setEditEndDate(campaign.endDate);
      setIsActive(campaign.isActive);
    }
  }, [campaign]);

  const handleSave = useCallback(() => {
    if (campaign) {
      onSave({
        id: campaign.id,
        title: editTitle,
        description: editDescription,
        entryThreshold: parseInt(editEntryThreshold),
        bonusMonths: parseInt(editBonusMonths),
        startDate: editStartDate,
        endDate: editEndDate,
        isActive: isActive,
      });
    }
    onClose();
  }, [
    editTitle,
    editDescription,
    editEntryThreshold,
    editBonusMonths,
    editStartDate,
    editEndDate,
    isActive,
    campaign,
    onSave,
    onClose,
  ]);

  if (!visible || !campaign) return null;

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
            Kampanya Yönetimi
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6" showsVerticalScrollIndicator={false}>
          {/* Başlık */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Kampanya Başlığı
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Kampanya başlığı"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Açıklama */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Kampanya Açıklaması
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={editDescription}
              onChangeText={setEditDescription}
              placeholder="Kampanya açıklaması"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Giriş Eşiği */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Giriş Eşiği (Kaç Giriş Sonrası Ödül)
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={editEntryThreshold}
              onChangeText={(text) => {
                // Sadece rakam girişine izin ver
                if (/^\d*$/.test(text)) {
                  setEditEntryThreshold(text);
                }
              }}
              placeholder="Örnek: 100"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Bonus Ay */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Bonus Ay Sayısı
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={editBonusMonths}
              onChangeText={(text) => {
                // Sadece rakam girişine izin ver
                if (/^\d*$/.test(text)) {
                  setEditBonusMonths(text);
                }
              }}
              placeholder="Örnek: 1"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Aktif/Pasif Toggle */}
          <View className="mb-6">
            <TouchableOpacity
              className="flex-row items-center p-4 bg-[#3A4857] rounded-xl"
              onPress={() => setIsActive(!isActive)}
            >
              <Ionicons
                name={isActive ? "checkbox" : "checkbox-outline"}
                size={20}
                color="#21BBD5"
              />
              <Text className="ml-3 text-white font-medium flex-1">
                Kampanya Aktif
              </Text>
              <View
                className={`px-3 py-1 rounded-full ${
                  isActive ? "bg-green-500/30" : "bg-red-500/30"
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    isActive ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {isActive ? "Aktif" : "Pasif"}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Kampanya Özeti */}
          <View className="bg-[#3A4857] rounded-2xl p-6 mt-8">
            <Text className="text-white text-lg font-bold mb-4">
              Kampanya Özeti
            </Text>

            <View className="mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-400">Başlık:</Text>
                <Text className="text-white font-medium">{editTitle}</Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-400">Giriş Eşiği:</Text>
                <Text className="text-[#21BBD5] font-medium">
                  {editEntryThreshold} giriş
                </Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-400">Bonus:</Text>
                <Text className="text-[#21BBD5] font-medium">
                  +{editBonusMonths} ay
                </Text>
              </View>
            </View>

            <View className="h-px bg-gray-600 my-4" />

            <View className="flex-row items-center">
              <Ionicons
                name={isActive ? "checkmark-circle" : "close-circle"}
                size={20}
                color={isActive ? "#10b981" : "#ef4444"}
              />
              <Text
                className={`ml-2 font-medium ${
                  isActive ? "text-green-400" : "text-red-400"
                }`}
              >
                Kampanya {isActive ? "Aktif" : "Pasif"}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
