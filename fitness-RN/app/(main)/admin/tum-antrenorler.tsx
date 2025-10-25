import React, { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput as RNTextInput,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import EditTrainerModal from "@/components/EditTrainerModal";
import TrainerCard from "@/components/TrainerCard";
import { Ionicons } from "@expo/vector-icons";

interface Trainer {
  id: number;
  name: string;
  specialty: string;
  students: number;
  experience: string;
  status: string;
  phone?: string;
  email?: string;
  certification?: string;
  hourlyRate?: string;
  availability?: string[];
  bio?: string;
}

export default function TumAntrenorlerScreen() {
  const [searchText, setSearchText] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("Tümü");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);

  const trainers: Trainer[] = [
    {
      id: 1,
      name: "Ayşe Demir",
      specialty: "Pilates & Mobility",
      students: 24,
      experience: "5 yıl",
      status: "Aktif",
    },
    {
      id: 2,
      name: "Mehmet Kaya",
      specialty: "Kuvvet & Kondisyon",
      students: 18,
      experience: "8 yıl",
      status: "Aktif",
    },
    {
      id: 3,
      name: "Dilan Yıldız",
      specialty: "Zumba & Cardio",
      students: 31,
      experience: "3 yıl",
      status: "Aktif",
    },
    {
      id: 4,
      name: "Emre Özkan",
      specialty: "Yoga & Fitness",
      students: 27,
      experience: "6 yıl",
      status: "İzinli",
    },
    {
      id: 5,
      name: "Selin Çelik",
      specialty: "Boxing & Fitness",
      students: 12,
      experience: "2 yıl", // Yeni antrenör
      status: "Aktif",
    },
    {
      id: 6,
      name: "Burak Demir",
      specialty: "Crossfit",
      students: 22,
      experience: "4 yıl",
      status: "İzinli",
    },
    {
      id: 7,
      name: "Elif Koç",
      specialty: "Yoga & Pilates",
      students: 15,
      experience: "1 yıl", // Yeni antrenör
      status: "Aktif",
    },
  ];

  const handleEditTrainer = useCallback((trainer: Trainer) => {
    setEditingTrainer(trainer);
    setShowEditModal(true);
  }, []);

  const handleAddTrainer = useCallback(() => {
    setEditingTrainer(null);
    setShowEditModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowEditModal(false);
    setEditingTrainer(null);
  }, []);

  const handleSaveTrainer = useCallback((trainerData: any) => {
    // Burada API'ye kaydetme işlemi yapılacak
    console.log("Trainer saved:", trainerData);
    // Antrenörler listesini güncelle
  }, []);

  const handleDeleteTrainer = useCallback((trainerId: number) => {
    // Burada API'den silme işlemi yapılacak
    console.log("Trainer deleted:", trainerId);
    // Antrenörler listesini güncelle
  }, []);

  // Filtrelenmiş antrenörler listesi
  const filteredTrainers = trainers.filter((trainer) => {
    // Arama filtresi
    const matchesSearch =
      trainer.name.toLowerCase().includes(searchText.toLowerCase()) ||
      trainer.specialty.toLowerCase().includes(searchText.toLowerCase());

    // Durum filtresi
    let matchesFilter = true;
    switch (selectedFilter) {
      case "İzinli":
        matchesFilter = trainer.status === "İzinli";
        break;
      case "Tümü":
      default:
        matchesFilter = true;
        break;
    }

    return matchesSearch && matchesFilter;
  });

  // Her segment için sayı hesaplama
  const getSegmentCount = (filter: string) => {
    switch (filter) {
      case "İzinli":
        return trainers.filter((t) => t.status === "İzinli").length;
      case "Tümü":
      default:
        return trainers.length;
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Tüm Antrenörler"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Search and Filter */}
      <View className="px-4 py-3">
        <View className="flex-row items-center bg-[#3A4857] rounded-xl px-4 py-3 mb-3">
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <RNTextInput
            className="flex-1 text-white ml-3"
            placeholder="Antrenör ara..."
            placeholderTextColor="#9CA3AF"
            value={searchText}
            onChangeText={setSearchText}
          />
          <TouchableOpacity className="ml-3">
            <Ionicons name="options" size={20} color="#21BBD5" />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View className="flex-row bg-[#3A4857] rounded-xl p-1">
          {["Tümü", "İzinli"].map((filter) => (
            <TouchableOpacity
              key={filter}
              className={`flex-1 py-3 rounded-lg ${
                selectedFilter === filter ? "bg-[#21BBD5]" : "bg-transparent"
              }`}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text
                className={`text-center text-sm font-medium ${
                  selectedFilter === filter ? "text-white" : "text-gray-400"
                }`}
              >
                {filter}
              </Text>
              <Text
                className={`text-center text-xs mt-1 ${
                  selectedFilter === filter ? "text-blue-100" : "text-gray-500"
                }`}
              >
                {getSegmentCount(filter)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Trainers List */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {filteredTrainers.length > 0 ? (
          filteredTrainers.map((trainer) => (
            <TrainerCard
              key={trainer.id}
              trainer={trainer}
              onEdit={handleEditTrainer}
            />
          ))
        ) : (
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="fitness-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 mb-2">
              {searchText
                ? "Arama sonucu bulunamadı"
                : `${selectedFilter} antrenör bulunamadı`}
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8">
              {searchText
                ? "Farklı anahtar kelimeler deneyin"
                : selectedFilter === "Yeni"
                ? "Henüz yeni antrenör bulunmuyor"
                : `${selectedFilter} durumunda antrenör bulunmuyor`}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add Trainer FAB */}
      <TouchableOpacity
        className="absolute bottom-20 right-6 w-14 h-14 bg-[#21BBD5] rounded-full items-center justify-center shadow-lg"
        style={{ elevation: 8 }}
        onPress={handleAddTrainer}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      <EditTrainerModal
        visible={showEditModal}
        trainer={editingTrainer}
        onClose={handleCloseModal}
        onSave={handleSaveTrainer}
        onDelete={handleDeleteTrainer}
      />

      <RoleBasedBottomNav role="admin" activeTab="trainers" />
    </View>
  );
}
