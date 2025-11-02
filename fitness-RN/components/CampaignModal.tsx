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
  discountPercentage: number;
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
  const [editDiscount, setEditDiscount] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (campaign) {
      setEditTitle(campaign.title);
      setEditDescription(campaign.description);
      setEditDiscount(campaign.discountPercentage.toString());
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
        discountPercentage: parseInt(editDiscount),
        startDate: editStartDate,
        endDate: editEndDate,
        isActive: isActive,
      });
    }
    onClose();
  }, [
    editTitle,
    editDescription,
    editDiscount,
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

          {/* İndirim Yüzdesi */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              İndirim Yüzdesi (%)
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={editDiscount}
              onChangeText={setEditDiscount}
              placeholder="İndirim yüzdesi"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Başlangıç Tarihi */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Başlangıç Tarihi
            </Text>
            <View className="flex-row items-center bg-[#3A4857] px-4 py-4 rounded-xl">
              <Ionicons name="calendar-outline" size={20} color="#21BBD5" />
              <RNTextInput
                className="flex-1 text-white ml-2"
                value={editStartDate}
                onChangeText={setEditStartDate}
                placeholder="GG.AA.YYYY"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          {/* Bitiş Tarihi */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Bitiş Tarihi
            </Text>
            <View className="flex-row items-center bg-[#3A4857] px-4 py-4 rounded-xl">
              <Ionicons name="calendar-outline" size={20} color="#21BBD5" />
              <RNTextInput
                className="flex-1 text-white ml-2"
                value={editEndDate}
                onChangeText={setEditEndDate}
                placeholder="GG.AA.YYYY"
                placeholderTextColor="#9CA3AF"
              />
            </View>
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
                <Text className="text-gray-400">İndirim:</Text>
                <Text className="text-[#21BBD5] font-medium">
                  %{editDiscount}
                </Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-400">Başlangıç:</Text>
                <Text className="text-white font-medium">{editStartDate}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-400">Bitiş:</Text>
                <Text className="text-white font-medium">{editEndDate}</Text>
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
