import React, { useState } from "react";
import {
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { Text } from "@/components/Text";
import { Ionicons } from "@expo/vector-icons";

interface Trainer {
  id: number;
  name: string;
  specialty?: string;
  monthlyPrivateLessonHours?: number;
}

interface TrainerSelectorProps {
  trainers: Trainer[];
  selectedTrainer: string;
  onSelectTrainer: (trainerName: string, monthlyHours: number) => void;
  label?: string;
}

export default function TrainerSelector({
  trainers,
  selectedTrainer,
  onSelectTrainer,
  label = "Antrenör",
}: TrainerSelectorProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTrainers = trainers.filter((trainer) =>
    trainer.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectTrainer = (trainer: Trainer) => {
    onSelectTrainer(trainer.name, trainer.monthlyPrivateLessonHours || 0);
    setModalVisible(false);
    setSearchQuery("");
  };

  return (
    <View className="mb-4">
      <Text className="text-gray-300 text-sm mb-2">{label}</Text>

      {/* Selector Button */}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="bg-[#3A4857] rounded-lg px-4 py-3 border border-[#4A5568] flex-row items-center justify-between"
      >
        <Text className="text-white text-lg flex-1">
          {selectedTrainer || "Antrenör seçiniz"}
        </Text>
        <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
      </TouchableOpacity>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black bg-opacity-50 pt-16">
          <View className="flex-1 bg-[#2A2C38] rounded-t-3xl">
            {/* Header */}
            <View className="flex-row items-center justify-between px-6 py-4 border-b border-[#3A4857]">
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
              <Text className="text-white text-lg font-bold">Antrenör Seç</Text>
              <View style={{ width: 24 }} />
            </View>

            {/* Search Bar */}
            <View className="px-6 py-4">
              <View className="bg-[#3A4857] rounded-lg px-4 py-3 flex-row items-center">
                <Ionicons name="search" size={18} color="#9CA3AF" />
                <TextInput
                  className="flex-1 ml-3 text-white"
                  placeholder="Antrenör adı ara"
                  placeholderTextColor="#9CA3AF"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
            </View>

            {/* Trainers List */}
            <ScrollView
              className="flex-1 px-6"
              showsVerticalScrollIndicator={false}
            >
              {filteredTrainers.length > 0 ? (
                <View className="pb-6">
                  {filteredTrainers.map((trainer) => (
                    <TouchableOpacity
                      key={trainer.id}
                      onPress={() => handleSelectTrainer(trainer)}
                      className={`p-4 rounded-lg mb-3 border-2 ${
                        selectedTrainer === trainer.name
                          ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                          : "bg-[#3A4857] border-[#3A4857]"
                      }`}
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <Text
                            className={`text-lg font-semibold ${
                              selectedTrainer === trainer.name
                                ? "text-[#21BBD5]"
                                : "text-white"
                            }`}
                          >
                            {trainer.name}
                          </Text>
                          {trainer.specialty && (
                            <Text className="text-gray-400 text-sm mt-1">
                              {trainer.specialty}
                            </Text>
                          )}
                          {trainer.monthlyPrivateLessonHours! > 0 && (
                            <Text className="text-[#21BBD5] text-xs mt-1 font-medium">
                              {trainer.monthlyPrivateLessonHours} saat/ay
                            </Text>
                          )}
                        </View>
                        {selectedTrainer === trainer.name && (
                          <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color="#21BBD5"
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View className="flex-1 items-center justify-center py-20">
                  <Ionicons name="search" size={48} color="#6B7280" />
                  <Text className="text-gray-400 text-lg mt-4">
                    Antrenör bulunamadı
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
