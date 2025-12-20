import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput as RNTextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import EditTrainerModal from "@/components/EditTrainerModal";
import TrainerCard from "@/components/TrainerCard";
import { Ionicons } from "@expo/vector-icons";
import { useTrainerStore } from "@/store/trainerStore";
import {
  trainerService,
  type Trainer,
  mapTrainerResponseToFrontend,
  mapTrainerFrontendToBackend,
} from "@/services/admin/antrenorService";

export default function TumAntrenorlerScreen() {
  const [searchText, setSearchText] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("Tümü");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);

  // Zustand store
  const { trainers, loading, error, loadTrainers } = useTrainerStore();

  useEffect(() => {
    loadTrainers();
  }, []);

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

  const handleSaveTrainer = useCallback(
    async (trainerData: any) => {
      try {
        // Frontend formatından backend formatına dönüştür
        const backendTrainerData = mapTrainerFrontendToBackend(trainerData);

        if (trainerData.id) {
          // Mevcut antrenörü güncelle
          const result = await trainerService.updateTrainer(
            trainerData.id,
            backendTrainerData
          );
          Alert.alert("Başarılı", "Antrenör bilgileri güncellendi");
        } else {
          // Yeni antrenör ekle
          const result = await trainerService.addTrainer(backendTrainerData);
          console.log("Add trainer result:", result);
          Alert.alert("Başarılı", "Yeni antrenör eklendi");
        }

        // Modal'ı kapat
        handleCloseModal();

        // Listeyi yeniden yükle - modal kapandıktan sonra
        console.log("Reloading trainers after save...");
        await loadTrainers();
        console.log("Trainers reloaded successfully");
      } catch (error) {
        console.error("Error saving trainer:", error);
        Alert.alert("Hata", "Antrenör kaydedilirken hata oluştu");
      }
    },
    [loadTrainers, handleCloseModal]
  );

  const handleDeleteTrainer = useCallback(
    async (trainerId: number) => {
      try {
        await trainerService.deleteTrainer(trainerId);
        Alert.alert("Başarılı", "Antrenör silindi");

        // Listeyi yeniden yükle
        await loadTrainers();
        handleCloseModal();
      } catch (error) {
        console.error("Error deleting trainer:", error);
        Alert.alert("Hata", "Antrenör silinirken hata oluştu");
      }
    },
    [loadTrainers, handleCloseModal]
  );

  // Filtrelenmiş antrenörler listesi
  const filteredTrainers = trainers.filter((trainer) => {
    // Arama filtresi
    const trainerName = trainer.name.toLowerCase();
    const trainerSpecialty = trainer.specialties?.join(" ").toLowerCase() || "";
    const matchesSearch =
      trainerName.includes(searchText.toLowerCase()) ||
      trainerSpecialty.includes(searchText.toLowerCase());

    // Durum filtresi
    let matchesFilter = true;
    switch (selectedFilter) {
      case "İzinli":
        matchesFilter = trainer.onLeave === true;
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
        return trainers.filter((t) => t.onLeave === true).length;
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
        {loading ? (
          <View className="flex-1 items-center justify-center py-20">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 text-lg mt-4">
              Antrenörler yükleniyor...
            </Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
            <Text className="text-red-400 text-lg mt-4 mb-2">Hata Oluştu</Text>
            <Text className="text-gray-400 text-sm text-center px-8 mb-4">
              {error}
            </Text>
            <TouchableOpacity
              className="bg-[#21BBD5] px-6 py-3 rounded-lg"
              onPress={loadTrainers}
            >
              <Text className="text-white font-medium">Tekrar Dene</Text>
            </TouchableOpacity>
          </View>
        ) : filteredTrainers.length > 0 ? (
          filteredTrainers.map((trainer, index) => (
            <TrainerCard
              key={
                trainer.id ? `trainer-${trainer.id}` : `trainer-index-${index}`
              }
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

      {/* Add Trainer FAB - Only show when not on "İzinli" filter */}
      {selectedFilter !== "İzinli" && (
        <TouchableOpacity
          className="absolute bottom-20 right-6 w-14 h-14 bg-[#21BBD5] rounded-full items-center justify-center shadow-lg"
          style={{ elevation: 8 }}
          onPress={handleAddTrainer}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      )}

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
