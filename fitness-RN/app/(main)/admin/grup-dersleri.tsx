import React, { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import GroupClassCard from "@/components/GroupClassCard";
import GroupClassModal from "@/components/GroupClassModal";
import groupLessonService, { GroupLesson } from "@/services/groupLessonService";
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
  const [groupLessons, setGroupLessons] = useState<GroupLesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGroupLessons();
  }, []);

  const loadGroupLessons = async () => {
    try {
      setLoading(true);
      const lessons = await groupLessonService.getAllGroupLessons();
      setGroupLessons(lessons);
      console.log("Loaded group lessons:", lessons);
    } catch (error) {
      console.error("Failed to load group lessons:", error);
      Alert.alert(
        "Bağlantı Hatası",
        "Backend sunucusuna bağlanılamadı. Lütfen sunucunun çalıştığından emin olun."
      );
      setGroupLessons([]); // Empty array when no data
    } finally {
      setLoading(false);
    }
  };

  // Convert backend data to frontend format
  const convertToGroupClass = (lesson: GroupLesson): GroupClass => {
    // Get first time slot for display
    const firstTime =
      lesson.Gunler && lesson.Gunler.length > 0 ? lesson.Gunler[0] : null;
    const startTime = firstTime
      ? firstTime.BaslangicSaati.substring(0, 5)
      : "00:00";
    const endTime = firstTime ? firstTime.BitisSaati.substring(0, 5) : "00:00";

    return {
      id: lesson.DersId,
      name: lesson.DersAdi,
      startTime,
      endTime,
      days: lesson.Gunler ? lesson.Gunler.map((g) => g.Gun) : [],
      capacity: lesson.Kapasite,
      currentCapacity: Math.floor(Math.random() * lesson.Kapasite), // Random current capacity for demo
      instructor: lesson.Antrenor,
      status: "Düzenle" as const,
    };
  };

  const filteredClasses = groupLessons.map(convertToGroupClass);

  const handleEditClass = (groupClass: GroupClass) => {
    setEditingClass(groupClass);
    setModalVisible(true);
  };

  const handleAddNewClass = () => {
    setEditingClass(null);
    setModalVisible(true);
  };

  const handleSaveClass = async (
    classData: Omit<GroupClass, "id"> | GroupClass
  ) => {
    try {
      if ("id" in classData) {
        // TODO: Implement update functionality
        Alert.alert("Bilgi", "Güncelleme özelliği henüz eklenmedi.");
      } else {
        // TODO: Implement add functionality
        Alert.alert("Bilgi", "Ekleme özelliği henüz eklenmedi.");
      }
      setModalVisible(false);
      // Reload data after save
      await loadGroupLessons();
    } catch (error) {
      Alert.alert("Hata", "İşlem gerçekleştirilirken bir hata oluştu.");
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
        {loading ? (
          <View className="flex-1 items-center justify-center mt-20">
            <Text className="text-gray-400 text-lg">
              Grup dersleri yükleniyor...
            </Text>
          </View>
        ) : filteredClasses.length > 0 ? (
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
