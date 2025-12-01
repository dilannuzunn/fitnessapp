import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import PrivateLessonCard from "@/components/PrivateLessonCard";
import PrivateLessonModal from "@/components/PrivateLessonModal";
import { Ionicons } from "@expo/vector-icons";

interface PrivateLesson {
  id: number;
  date: string;
  time: string;
  room: string;
  member: string;
  memberPhone?: string;
  trainer: string;
  status: "Planlandı" | "Onaylandı" | "İptal Edildi";
}

export default function OzelDerslerScreen() {
  const [activeTab, setActiveTab] = useState<
    "Hepsi" | "Planlandı" | "Onaylandı" | "İptal Edildi"
  >("Hepsi");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingLesson, setEditingLesson] = useState<PrivateLesson | null>(
    null
  );

  const [privateLessons, setPrivateLessons] = useState<PrivateLesson[]>([
    {
      id: 1,
      date: "25 Ekim 2025",
      time: "09:00",
      room: "Oda 1",
      member: "Ahmet Yılmaz",
      trainer: "Mehmet Kaya",
      status: "Planlandı",
    },
    {
      id: 2,
      date: "25 Ekim 2025",
      time: "11:00",
      room: "Oda 2",
      member: "Ayşe Demir",
      trainer: "Ayşe Kara",
      status: "Onaylandı",
    },
    {
      id: 3,
      date: "26 Ekim 2025",
      time: "16:00",
      room: "Oda 3",
      member: "Emre Koç",
      trainer: "Selin Arslan",
      status: "Onaylandı",
    },
    {
      id: 4,
      date: "26 Ekim 2025",
      time: "16:00",
      room: "Oda 4",
      member: "Can Yıldız",
      trainer: "Taha Demir",
      status: "Planlandı",
    },
    {
      id: 5,
      date: "26 Ekim 2025",
      time: "16:00",
      room: "Oda 5",
      member: "Selin Özkan",
      trainer: "Dilan Uzun",
      status: "Planlandı",
    },
  ]);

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

  const handleCancelLesson = (lesson: PrivateLesson) => {
    setPrivateLessons((prevLessons) =>
      prevLessons.map((l) =>
        l.id === lesson.id ? { ...l, status: "İptal Edildi" as const } : l
      )
    );
    console.log("Lesson cancelled:", lesson);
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
      <ScrollView className="flex-1 mx-6" showsVerticalScrollIndicator={false}>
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
