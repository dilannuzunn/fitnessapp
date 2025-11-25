import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import GroupClassCard from "@/components/GroupClassCard";
import GroupClassModal from "@/components/GroupClassModal";
import { useGroupClassStorage } from "@/context/GroupClassStorageContext";
import { Ionicons } from "@expo/vector-icons";

interface GroupClass {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  days: string[];
  capacity: number;
  currentCapacity: number;
  instructor: string;
  status: "Düzenle";
}

export default function GrupDersleriScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<GroupClass | null>(null);

  const { groupClasses, addGroupClass, updateGroupClass, deleteGroupClass } =
    useGroupClassStorage();

  const filteredClasses = groupClasses;

  const handleEditClass = (groupClass: GroupClass) => {
    setEditingClass(groupClass);
    setModalVisible(true);
  };

  const handleAddNewClass = () => {
    setEditingClass(null);
    setModalVisible(true);
  };

  const handleSaveClass = (classData: Omit<GroupClass, "id"> | GroupClass) => {
    if ("id" in classData) {
      // Editing existing class
      updateGroupClass(classData.id, classData);
    } else {
      // Adding new class
      addGroupClass(classData);
    }
    setModalVisible(false);
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Grup Dersleri"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Classes List */}
      <ScrollView className="flex-1 mx-6" showsVerticalScrollIndicator={false}>
        {filteredClasses.length > 0 ? (
          filteredClasses.map((groupClass) => (
            <GroupClassCard
              key={groupClass.id}
              groupClass={groupClass}
              onEdit={handleEditClass}
            />
          ))
        ) : (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="people-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 text-center">
              Henüz grup dersi bulunmuyor
            </Text>
          </View>
        )}
      </ScrollView>

      {/* FAB Button */}
      <TouchableOpacity
        className="absolute bottom-20 right-6 w-14 h-14 bg-[#21BBD5] rounded-full items-center justify-center shadow-lg"
        onPress={handleAddNewClass}
        style={{ elevation: 8 }}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Group Class Modal */}
      <GroupClassModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveClass}
        editingClass={editingClass}
      />
    </View>
  );
}
