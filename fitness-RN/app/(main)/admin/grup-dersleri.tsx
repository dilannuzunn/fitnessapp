import React, { useState, useEffect } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import GroupClassCard from "@/components/GroupClassCard";
import GroupClassModal from "@/components/GroupClassModal";
import groupLessonService, {
  GroupLesson,
  GroupLessonDto,
  GroupClass,
  mapGroupLessonToFrontend,
  mapGroupClassToBackend,
} from "@/services/admin/dersService";
import { Ionicons } from "@expo/vector-icons";
import { useTrainerStore } from "@/store/trainerStore";
import { useSalonStore } from "@/store/salonStore";

export default function GrupDersleriScreen() {
  const { loadTrainers } = useTrainerStore();
  const { loadSalons } = useSalonStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<GroupClass | null>(null);
  const [groupLessons, setGroupLessons] = useState<GroupLesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrainers();
    loadSalons();
    loadGroupLessons();
  }, []);

  const loadGroupLessons = async () => {
    try {
      setLoading(true);
      const lessons = await groupLessonService.getAllGroupLessons();
      console.log(
        "Loaded group lessons RAW:",
        JSON.stringify(lessons, null, 2),
      );
      setGroupLessons(lessons);
      const mapped = lessons.map(mapGroupLessonToFrontend);
      console.log("Mapped group lessons:", JSON.stringify(mapped, null, 2));
    } catch (error) {
      console.error("Failed to load group lessons:", error);
      Alert.alert(
        "Bağlantı Hatası",
        "Backend sunucusuna bağlanılamadı. Lütfen sunucunun çalıştığından emin olun.",
      );
      setGroupLessons([]); // Empty array when no data
    } finally {
      setLoading(false);
    }
  };

  const filteredClasses = groupLessons.map(mapGroupLessonToFrontend);

  const handleEditClass = (groupClass: any) => {
    // Tip kontrolünü gevşet
    setEditingClass(groupClass);
    setModalVisible(true);
  };

  const handleAddNewClass = () => {
    setEditingClass(null);
    setModalVisible(true);
  };

  const handleSaveClass = async (
    classData: any, // Tip kontrolünü gevşet
  ) => {
    try {
      // Trainer ID kontrolü
      if (!classData.trainerId) {
        Alert.alert("Hata", "Lütfen bir antrenör seçin");
        return;
      }

      // Frontend'den backend formatına dönüştür
      const backendData = mapGroupClassToBackend(classData);

      if (classData.id) {
        // Güncelleme - GrupDersUpdateDto formatı
        // TimeSpan formatına çevir (HH:mm -> HH:mm:ss)
        const parseTimeToTimeSpan = (timeStr: string): string => {
          const parts = timeStr.split(":");
          const hours = parseInt(parts[0] || "0", 10);
          const minutes = parseInt(parts[1] || "0", 10);
          return `${hours.toString().padStart(2, "0")}:${minutes
            .toString()
            .padStart(2, "0")}:00`;
        };

        const updateDto: any = {
          DersIsmi: classData.name,
          Tarih: new Date().toISOString(),
          MaxKatilimci: classData.capacity,
          Aciklama: "",
          AntrenorId: classData.trainerId,
          DersGunleri: classData.days.map((day: string) => ({
            Gun: day,
            BaslangicSaati: parseTimeToTimeSpan(classData.startTime),
            BitisSaati: parseTimeToTimeSpan(classData.endTime),
          })),
        };
        await groupLessonService.updateGroupLesson(classData.id, updateDto);
        Alert.alert("Başarılı", "Grup dersi güncellendi");
      } else {
        // Yeni ekleme
        await groupLessonService.createGroupLesson(backendData);
        Alert.alert("Başarılı", "Grup dersi eklendi");
      }
      setModalVisible(false);
      setEditingClass(null);
      // Reload data after save
      await loadGroupLessons();
    } catch (error: any) {
      console.error("Save class error:", error);
      Alert.alert(
        "Hata",
        error.message || "İşlem gerçekleştirilirken bir hata oluştu.",
      );
    }
  };

  const handleDeleteClass = async (id: number) => {
    try {
      await groupLessonService.deleteGroupLesson(id);
      Alert.alert("Başarılı", "Grup dersi silindi");
      setModalVisible(false);
      setEditingClass(null);
      await loadGroupLessons();
    } catch (error: any) {
      console.error("Delete class error:", error);
      Alert.alert("Hata", error.message || "Ders silinirken bir hata oluştu.");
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
              key={`group-class-${groupClass.id}`}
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
        onDelete={handleDeleteClass}
        editingClass={editingClass}
      />
    </View>
  );
}
