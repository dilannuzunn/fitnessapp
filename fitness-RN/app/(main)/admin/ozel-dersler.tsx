import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import PrivateLessonCard from "@/components/PrivateLessonCard";
import PrivateLessonModal from "@/components/PrivateLessonModal";
import { Ionicons } from "@expo/vector-icons";
import {
  privateLessonService,
  PrivateLessonResponse as PrivateLesson,
} from "@/services/admin/randevuService";
import { useAuthStore } from "@/store/authStore";

export default function OzelDerslerScreen() {
  const [activeTab, setActiveTab] = useState<
    "Hepsi" | "Planlandı" | "Onaylandı" | "İptal Edildi"
  >("Hepsi");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingLesson, setEditingLesson] = useState<PrivateLesson | null>(
    null
  );

  const [privateLessons, setPrivateLessons] = useState<PrivateLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    loadPrivateLessons();
  }, []);

  const loadPrivateLessons = async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Backend ekibinden özel dersleri getirmek için endpoint istenmeli
      // Örnek: GET /api/admin/Randevular/ozel-dersler
      // const data = await privateLessonService.getAllPrivateLessons();
      // setPrivateLessons(data);
      setPrivateLessons([]);
      setError("Özel dersleri listelemek için backend endpoint'i eklenmeli. Backend ekibine GET /api/admin/Randevular endpoint'ini özel ders filtreleme ile eklemeyi isteyin.");
    } catch (err) {
      console.error("Error loading private lessons:", err);
      setError("Özel dersler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const filteredLessons = privateLessons.filter((lesson) => {
    if (activeTab === "Hepsi") return true;
    return lesson.status === activeTab;
  });

  const handleEditLesson = (lesson: PrivateLesson) => {
    setEditingLesson(lesson);
    setModalVisible(true);
  };

  const handleApproveLesson = (lesson: PrivateLesson) => {
    setPrivateLessons((prevLessons) =>
      prevLessons.map((l) =>
        l.id === lesson.id ? { ...l, status: "Onaylandı" as const } : l
      )
    );
    console.log("Lesson approved:", lesson);
  };

  const handleCancelLesson = async (lesson: PrivateLesson) => {
    Alert.alert(
      "Dersi İptal Et",
      `${lesson.member} adlı üyenin dersini iptal etmek istediğinizden emin misiniz?`,
      [
        { text: "Hayır", style: "cancel" },
        {
          text: "Evet, İptal Et",
          onPress: async () => {
            try {
              // Backend'e iptal isteği gönder - AuthStore'dan antrenor ID al
              const antrenorId = user?.kullanici_id
                ? parseInt(user.kullanici_id)
                : 1;
              await privateLessonService.cancelPrivateLesson(
                lesson.id,
                antrenorId
              );

              // Local state'i güncelle
              setPrivateLessons((prevLessons) =>
                prevLessons.map((l) =>
                  l.id === lesson.id
                    ? { ...l, status: "İptal Edildi" as const }
                    : l
                )
              );
              Alert.alert("Başarılı", "Ders iptal edildi");
            } catch (err) {
              Alert.alert("Hata", "Ders iptal edilirken hata oluştu");
              console.error("Error canceling lesson:", err);
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleAddNewLesson = () => {
    setEditingLesson(null);
    setModalVisible(true);
  };

  const handleSaveLesson = (lessonData: Omit<PrivateLesson, "id">) => {
    if (editingLesson) {
      // Düzenleme
      setPrivateLessons((prevLessons) =>
        prevLessons.map((lesson) =>
          lesson.id === editingLesson.id ? { ...lesson, ...lessonData } : lesson
        )
      );
    } else {
      // Yeni ders ekleme
      const newLesson: PrivateLesson = {
        ...lessonData,
        id: Math.max(...privateLessons.map((l) => l.id), 0) + 1,
      };
      setPrivateLessons((prevLessons) => [...prevLessons, newLesson]);
    }
    setModalVisible(false);
    setEditingLesson(null);
  };

  const tabs = ["Hepsi", "Planlandı", "Onaylandı", "İptal Edildi"] as const;

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Özel Dersler"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Segmented Control */}
      <View className="mx-6 mt-6 mb-4">
        <View className="bg-[#3A4857] rounded-xl p-2 flex-row">
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              className={`flex-1 py-3 rounded-lg ${
                activeTab === tab ? "bg-[#21BBD5]" : "bg-transparent"
              }`}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                className={`text-center font-medium ${
                  activeTab === tab ? "text-white" : "text-gray-400"
                }`}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Lessons List */}
      {loading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#21BBD5" />
          <Text className="text-gray-400 mt-4">Dersler yükleniyor...</Text>
        </View>
      )}

      {!loading && error && (
        <ScrollView className="flex-1 mx-6 mt-6">
          <View className="bg-red-900 rounded-2xl p-5 mb-6">
            <Text className="text-red-200 text-center">{error}</Text>
            <TouchableOpacity
              className="bg-red-700 px-4 py-2 rounded-lg mt-3"
              onPress={loadPrivateLessons}
            >
              <Text className="text-white text-center font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {!loading && (
        <ScrollView
          className="flex-1 mx-6"
          showsVerticalScrollIndicator={false}
        >
          {filteredLessons.length > 0 ? (
            filteredLessons.map((lesson) => (
              <PrivateLessonCard
                key={lesson.id}
                lesson={lesson}
                onEdit={handleEditLesson}
                onApprove={handleApproveLesson}
                onCancel={handleCancelLesson}
              />
            ))
          ) : (
            <View className="flex-1 items-center justify-center mt-20">
              <Ionicons name="calendar-outline" size={64} color="#6B7280" />
              <Text className="text-gray-400 text-lg mt-4 text-center">
                {activeTab === "Hepsi"
                  ? "Henüz özel ders bulunmuyor"
                  : `${activeTab} durumunda ders bulunmuyor`}
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* Add Private Lesson FAB */}
      <TouchableOpacity
        className="absolute bottom-20 right-6 w-14 h-14 bg-[#21BBD5] rounded-full items-center justify-center shadow-lg"
        style={{ elevation: 8 }}
        onPress={handleAddNewLesson}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Private Lesson Modal */}
      <PrivateLessonModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveLesson}
        editingLesson={editingLesson}
      />
    </View>
  );
}
