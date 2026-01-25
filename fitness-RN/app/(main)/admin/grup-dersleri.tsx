import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Animated,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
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
import GroupClassModal from "@/components/GroupClassModal";

/* ================= ACCORDION COMPONENT ================= */

const AdminAccordionItem = ({
  item,
  onEdit,
  onDelete,
}: {
  item: GroupClass;
  onEdit: (item: GroupClass) => void;
  onDelete: (id: number) => void;
}) => {
  return (
    <View className="bg-[#3A4857] rounded-2xl mb-4 overflow-hidden p-5">
      <View className="flex-row justify-between items-center">
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <Text className="text-white text-lg font-bold mr-3">
              {item.name}
            </Text>
            <View className="px-2 py-1 rounded-xl bg-[#21BBD5]/20">
              <Text className="text-xs font-semibold text-[#21BBD5]">
                {item.currentCapacity}/{item.capacity}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center mb-3">
            <Ionicons name="time" size={16} color="#21BBD5" />
            <Text className="text-gray-400 text-sm ml-2">{item.time}</Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="calendar" size={16} color="#21BBD5" />
            <Text className="text-gray-400 text-sm ml-2">
              {item.days.join(", ")}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-2 ml-4">
          <TouchableOpacity
            onPress={() => onEdit(item)}
            className="bg-[#21BBD5]/20 p-2 rounded-lg"
          >
            <Ionicons name="pencil" size={18} color="#21BBD5" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                "Sil",
                `"${item.name}" dersi silinecek. Emin misiniz?`,
                [
                  { text: "İptal", style: "cancel" },
                  {
                    text: "Sil",
                    style: "destructive",
                    onPress: () => onDelete(item.id),
                  },
                ],
              );
            }}
            className="bg-red-500/20 p-2 rounded-lg"
          >
            <Ionicons name="trash" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

/* ================= SCREEN ================= */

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

  const handleEditClass = (groupClass: GroupClass) => {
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

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Stats Cards */}
        {!loading && filteredClasses.length > 0 && (
          <View className="flex-row mx-6 mt-5 mb-5 justify-between">
            <View className="bg-[#3A4857] rounded-xl p-4 flex-1 mr-2">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-[#21BBD5] text-2xl font-bold">
                    {filteredClasses.length}
                  </Text>
                  <Text className="text-gray-400 text-xs">Aktif Ders</Text>
                </View>
                <Ionicons name="fitness" size={24} color="#21BBD5" />
              </View>
            </View>

            <View className="bg-[#3A4857] rounded-xl p-4 flex-1 ml-2">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-[#4ECDC4] text-2xl font-bold">
                    {filteredClasses.reduce(
                      (total, cls) => total + cls.currentCapacity,
                      0,
                    )}
                  </Text>
                  <Text className="text-gray-400 text-xs">
                    Toplam Katılımcı
                  </Text>
                </View>
                <Ionicons name="people" size={24} color="#4ECDC4" />
              </View>
            </View>
          </View>
        )}

        {/* Classes List */}
        <View className="mx-6 mb-24">
          <Text className="text-white text-lg font-semibold mb-4">
            {loading ? "Yükleniyor..." : "Aktif Dersler"}
          </Text>
          {loading ? (
            <View className="items-center py-12">
              <Text className="text-gray-400">Grup dersleri yükleniyor...</Text>
            </View>
          ) : filteredClasses.length > 0 ? (
            filteredClasses.map((groupClass) => (
              <AdminAccordionItem
                key={`group-class-${groupClass.id}`}
                item={groupClass}
                onEdit={handleEditClass}
                onDelete={handleDeleteClass}
              />
            ))
          ) : (
            <View className="bg-[#3A4857] rounded-2xl p-8 items-center">
              <Ionicons name="people-outline" size={48} color="#21BBD5" />
              <Text className="text-gray-400 text-lg font-semibold mt-4">
                Henüz grup dersi bulunmuyor
              </Text>
              <Text className="text-gray-500 text-sm mt-2 text-center">
                Grup dersi eklemek için aşağıdaki butonu kullanın.
              </Text>
            </View>
          )}
        </View>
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
