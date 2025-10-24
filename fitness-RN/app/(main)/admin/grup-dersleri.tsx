import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import GroupClassCard from "@/components/GroupClassCard";
import GroupClassModal from "@/components/GroupClassModal";
import { Ionicons } from "@expo/vector-icons";

interface GroupClass {
  id: number;
  name: string;
  time: string;
  day: string;
  capacity: string;
  instructor: string;
  status: "Düzenle";
}

export default function GrupDersleriScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<GroupClass | null>(null);

  const [groupClasses, setGroupClasses] = useState<GroupClass[]>([
    {
      id: 1,
      name: "Pilates",
      time: "09:00-10:00",
      day: "Pazartesi",
      capacity: "12/15 Kişi",
      instructor: "Ayşe Yılmaz",
      status: "Düzenle",
    },
    {
      id: 2,
      name: "Yoga",
      time: "11:00-12:00",
      day: "Salı",
      capacity: "8/12 Kişi",
      instructor: "Mehmet Kaya",
      status: "Düzenle",
    },
    {
      id: 3,
      name: "Crossfit",
      time: "18:00-19:00",
      day: "Çarşamba",
      capacity: "15/20 Kişi",
      instructor: "Fatma Şahin",
      status: "Düzenle",
    },
    {
      id: 4,
      name: "Zumba",
      time: "19:30-20:30",
      day: "Perşembe",
      capacity: "10/15 Kişi",
      instructor: "Selin Arslan",
      status: "Düzenle",
    },
    {
      id: 5,
      name: "Body Pump",
      time: "07:00-08:00",
      day: "Cuma",
      capacity: "6/10 Kişi",
      instructor: "Ali Çelik",
      status: "Düzenle",
    },
  ]);

  // No filtering needed, show all classes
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
      setGroupClasses((prevClasses) =>
        prevClasses.map((c) => (c.id === classData.id ? classData : c))
      );
    } else {
      // Adding new class
      const newClass: GroupClass = {
        ...classData,
        id: Math.max(...groupClasses.map((c) => c.id), 0) + 1,
      };
      setGroupClasses((prevClasses) => [...prevClasses, newClass]);
    }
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
