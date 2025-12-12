import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  SectionList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import EditMovementModal from "@/components/EditMovementModal";
import { Ionicons } from "@expo/vector-icons";
import { useMovements, Movement } from "@/context/MovementsContext";
import { movementService } from "@/services/shared/hareketService";

export default function HareketlerScreen() {
  const {
    movements: contextMovements,
    categories: contextCategories,
    addMovement,
    removeMovement,
    updateMovement,
  } = useMovements();

  const [movements, setMovements] = useState<Movement[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState<
    Movement | undefined
  >();
  const [isNewMovement, setIsNewMovement] = useState(true);

  useEffect(() => {
    loadMovements();
  }, []);

  const loadMovements = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await movementService.getAllMovements();

      // Backend'den gelen veriyi UI formatına dönüştür
      const formattedMovements: Movement[] = data.map((item: any) => ({
        id: item.HareketId?.toString() || Math.random().toString(),
        name: item.HareketAdi || "",
        categories: item.Kategori ? [item.Kategori] : [],
        description: item.HareketMedia || undefined,
      }));

      setMovements(formattedMovements);

      // Kategorileri ayıkla
      const uniqueCategories = Array.from(
        new Set(formattedMovements.flatMap((m) => m.categories))
      ).sort();
      setCategories(uniqueCategories);
    } catch (err) {
      console.error("Error loading movements:", err);
      setError("Hareketler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  // Kategoriye göre hareketleri grupla
  const groupedMovements = categories.map((category) => ({
    title: category,
    data: movements.filter((m) => m.categories.includes(category)),
  }));

  const handleAddMovement = () => {
    setSelectedMovement(undefined);
    setIsNewMovement(true);
    setModalVisible(true);
  };

  const handleEditMovement = (movement: Movement) => {
    setSelectedMovement(movement);
    setIsNewMovement(false);
    setModalVisible(true);
  };

  const handleDeleteMovement = (id: string) => {
    Alert.alert(
      "Hareket Sil",
      "Bu hareketi silmek istediğinizden emin misiniz?",
      [
        { text: "İptal", onPress: () => {}, style: "cancel" },
        {
          text: "Sil",
          onPress: async () => {
            try {
              // Backend'e sil isteği gönder
              await movementService.deleteMovement(parseInt(id));

              // Local state'i güncelle
              removeMovement(id);
              setMovements((prev) => prev.filter((m) => m.id !== id));
              Alert.alert("Başarılı", "Hareket silindi");
            } catch (err) {
              Alert.alert("Hata", "Hareket silinirken hata oluştu");
              console.error("Error deleting movement:", err);
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleSaveMovement = async (movement: Movement) => {
    try {
      const movementData = {
        HareketAdi: movement.name,
        Kategori: movement.categories[0] || "Genel",
        ZorlukSeviyesi: "Orta",
        HareketMedia: movement.description,
      };

      if (selectedMovement && selectedMovement.id) {
        // Güncelle
        await movementService.updateMovement(
          parseInt(selectedMovement.id),
          movementData
        );
        updateMovement(selectedMovement.id, movement);
        setMovements((prev) =>
          prev.map((m) => (m.id === selectedMovement.id ? movement : m))
        );
        Alert.alert("Başarılı", "Hareket güncellendi");
      } else {
        // Yeni ekle
        const response = await movementService.createMovement(movementData);
        const newMovement: Movement = {
          ...movement,
          id: Date.now().toString(),
        };
        addMovement(newMovement);
        setMovements((prev) => [...prev, newMovement]);
        Alert.alert("Başarılı", "Hareket eklendi");
      }

      setModalVisible(false);
      setSelectedMovement(undefined);
    } catch (err) {
      Alert.alert("Hata", "Hareket kaydedilirken hata oluştu");
      console.error("Error saving movement:", err);
    }
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Hareketler"
        showBackButton={true}
        showMenuButton={false}
      />

      {loading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#21BBD5" />
          <Text className="text-gray-400 mt-4">Hareketler yükleniyor...</Text>
        </View>
      )}

      {!loading && error && (
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          <View className="bg-red-900 rounded-2xl p-5 mt-6">
            <Text className="text-red-200 text-center mb-3">{error}</Text>
            <TouchableOpacity
              className="bg-red-700 px-4 py-2 rounded-lg"
              onPress={loadMovements}
            >
              <Text className="text-white text-center font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="barbell-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 text-center">
              Henüz hareket eklenmemiş
            </Text>
          </View>
        </ScrollView>
      )}

      {!loading && movements.length === 0 && !error && (
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="barbell-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 text-center">
              Henüz hareket eklenmemiş
            </Text>
            <Text className="text-gray-500 text-sm mt-2 text-center px-8">
              Lütfen başlamak için aşağıdaki butonu kullanarak yeni hareket
              ekleyin.
            </Text>
          </View>
        </ScrollView>
      )}

      {!loading && movements.length > 0 && (
        <SectionList
          sections={groupedMovements}
          keyExtractor={(item, index) => item.id + index}
          showsVerticalScrollIndicator={false}
          className="flex-1 px-4"
          renderItem={({ item: movement }) => (
            <View className="bg-[#3A4857] rounded-lg p-4 mb-3">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-1">
                  <View className="flex-row items-center flex-wrap mb-1">
                    <Text className="text-white font-semibold text-base mr-2">
                      {movement.name}
                    </Text>
                    {/* Kategoriler yanında */}
                    <View className="flex-row flex-wrap gap-1">
                      {movement.categories.map((cat) => (
                        <View
                          key={cat}
                          className="bg-[#21BBD5]/20 px-2 py-1 rounded"
                        >
                          <Text className="text-[#21BBD5] text-xs font-semibold">
                            {cat}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {movement.description && (
                    <Text className="text-gray-400 text-sm mt-1">
                      {movement.description}
                    </Text>
                  )}

                  {/* Set ve Tekrar Sayısı */}
                  {(movement.sets || movement.reps) && (
                    <View className="flex-row items-center gap-4 mt-2">
                      {movement.sets && (
                        <View className="flex-row items-center">
                          <Ionicons
                            name="repeat"
                            size={14}
                            color="#21BBD5"
                            style={{ marginRight: 4 }}
                          />
                          <Text className="text-[#21BBD5] text-xs font-semibold">
                            {movement.sets} Set
                          </Text>
                        </View>
                      )}
                      {movement.reps && (
                        <View className="flex-row items-center">
                          <Ionicons
                            name="fitness"
                            size={14}
                            color="#21BBD5"
                            style={{ marginRight: 4 }}
                          />
                          <Text className="text-[#21BBD5] text-xs font-semibold">
                            {movement.reps} x Tekrar
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>

                <View className="flex-row gap-2 ml-3">
                  <TouchableOpacity
                    onPress={() => handleEditMovement(movement)}
                    className="bg-[#21BBD5] p-2 rounded-lg"
                  >
                    <Ionicons name="pencil" size={16} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteMovement(movement.id)}
                    className="bg-red-600 p-2 rounded-lg"
                  >
                    <Ionicons name="trash" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          renderSectionHeader={({ section: { title } }) => (
            <View className="mt-6 mb-3">
              <Text className="text-white text-lg font-bold">{title}</Text>
              <View className="h-0.5 bg-[#21BBD5]/30 mt-2" />
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      {/* FAB - Yeni Hareket Ekle */}
      <TouchableOpacity
        onPress={handleAddMovement}
        className="absolute bottom-28 right-6 bg-[#21BBD5] w-14 h-14 rounded-full items-center justify-center shadow-lg"
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* Modal */}
      <EditMovementModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveMovement}
        movement={selectedMovement}
        categories={categories}
        isNew={isNewMovement}
      />

      <RoleBasedBottomNav role="admin" activeTab="movements" />
    </View>
  );
}
