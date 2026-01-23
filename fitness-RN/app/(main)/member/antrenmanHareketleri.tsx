import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  SectionList,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useMovementStore } from "@/store/movementStore";
import { type MovementResponse as Movement } from "@/services/shared/hareketService";
import { useUserProgramsStore } from "@/store/userProgramsStore";
import { useProgramStore } from "@/store/programStore";
import hazirProgramService, {
  type HazirProgram,
} from "@/services/member/hazirProgramService";

export default function AntrenmanHareketleriScreen() {
  const { movements, loadMovements } = useMovementStore();
  const { addProgram } = useUserProgramsStore();
  const { templatePrograms } = useProgramStore();

  const [hazirProgramlar, setHazirProgramlar] = useState<HazirProgram[]>([]);
  const [loading, setLoading] = useState(false);

  // Extract unique categories from movements
  const categories = Array.from(
    new Set(movements.flatMap((m) => m.KategoriAdlari || [])),
  ).filter(Boolean);

  // Backend'den hazır programları ve hareketleri yükle
  useEffect(() => {
    loadHazirProgramlar();
    loadMovements();
  }, []);

  const loadHazirProgramlar = async () => {
    try {
      setLoading(true);
      const programlar = await hazirProgramService.getHazirProgramlar();
      setHazirProgramlar(programlar);
    } catch (error) {
      console.error("Hazır programlar yüklenemedi:", error);
      Alert.alert("Hata", "Hazır programlar yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const [showMovementSelection, setShowMovementSelection] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedMovements, setSelectedMovements] = useState<Movement[]>([]);
  const [isNamingModalVisible, setIsNamingModalVisible] = useState(false);
  const [programName, setProgramName] = useState("");
  const [programDescription, setProgramDescription] = useState("");

  // Kategoriye göre hareketleri grupla
  const groupedMovements = categories.map((category) => ({
    title: category,
    data: movements.filter((m) => m.KategoriAdlari?.includes(category)),
  }));

  const handleCreateCustomProgram = () => {
    setShowMovementSelection(true);
    setIsSelectionMode(true);
    setSelectedMovements([]);
  };

  const handleBackToPrograms = () => {
    setShowMovementSelection(false);
    setIsSelectionMode(false);
    setSelectedMovements([]);
  };

  const handleSaveReadyProgram = async (program: HazirProgram) => {
    try {
      setLoading(true);
      const response = await hazirProgramService.programaEkle(
        program.ProgramId,
      );

      if (response.success) {
        Alert.alert(
          "Başarılı",
          `${program.ProgramAdi} programı spor programlarınıza eklendi!`,
        );
      }
    } catch (error: any) {
      console.error("Program eklenirken hata:", error);
      Alert.alert(
        "Hata",
        error?.message || "Program eklenirken bir hata oluştu.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedMovements([]);
  };

  const handleMovementToggle = (movement: Movement) => {
    if (selectedMovements.some((m) => m.HareketId === movement.HareketId)) {
      setSelectedMovements(
        selectedMovements.filter((m) => m.HareketId !== movement.HareketId),
      );
    } else {
      setSelectedMovements([...selectedMovements, movement]);
    }
  };

  const handleCompleteSelection = () => {
    if (selectedMovements.length === 0) {
      Alert.alert("Uyarı", "Lütfen en az bir hareket seçin.");
      return;
    }
    setIsNamingModalVisible(true);
  };

  const handleSaveProgram = () => {
    if (!programName.trim()) {
      Alert.alert("Uyarı", "Lütfen program adını girin.");
      return;
    }

    // 1. Lokal store'a ekle (anlık UI update için)
    const newProgram = {
      id: Date.now().toString(),
      name: programName.trim(),
      description:
        programDescription.trim() ||
        `${selectedMovements.length} hareket içeren özel program`,
      exercises: selectedMovements.map((movement) => ({
        name: movement.HareketAdi,
        sets: 3,
        reps: "12",
        description: movement.ZorlukSeviyesi || "",
      })),
    };

    addProgram(newProgram);
    console.log("Lokal store'a eklendi:", newProgram);

    // 2. Backend'e gönder
    const hareketIds = selectedMovements.map((m) => m.HareketId);
    
    hazirProgramService
      .ozelProgramOlustur(programName.trim(), hareketIds)
      .then((response) => {
        console.log("Backend'den response:", response);
        
        if (response.success) {
          // 3. Backend'e eklenen programa ekle
          return hazirProgramService.programaEkle(response.programId);
        }
        throw new Error("Program oluşturulamadı");
      })
      .then(() => {
        Alert.alert(
          "Başarılı",
          "Program başarıyla oluşturuldu ve spor programınıza eklendi!",
        );
      })
      .catch((error) => {
        console.error("Program kaydetme hatası:", error);
        Alert.alert("Hata", "Program kaydedilirken bir hata oluştu.");
      })
      .finally(() => {
        // Reset states
        setIsSelectionMode(false);
        setSelectedMovements([]);
        setIsNamingModalVisible(false);
        setProgramName("");
        setProgramDescription("");
      });
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title={
          showMovementSelection
            ? isSelectionMode
              ? "Hareket Seç"
              : "Kendi Programını Oluştur"
            : "Programlar"
        }
        showBackButton={true}
        showMenuButton={false}
      />

      {!showMovementSelection ? (
        // Hazır Programlar Ana Sayfası
        <>
          <ScrollView
            className="flex-1 px-6 py-4"
            showsVerticalScrollIndicator={false}
          >
            {/* Hazır Programlar Başlığı */}
            <View className="mb-6">
              <Text className="text-white text-xl font-bold mb-2">
                Hazır Programlar
              </Text>
              <Text className="text-gray-400 text-sm">
                Antrenörlerimiz tarafından hazırlanan programları keşfedin
              </Text>
            </View>

            {/* Hazır Programlar Listesi */}
            {loading ? (
              <View className="flex-1 items-center justify-center mt-20">
                <Text className="text-gray-400 text-lg">Yükleniyor...</Text>
              </View>
            ) : hazirProgramlar.length === 0 ? (
              <View className="flex-1 items-center justify-center mt-20">
                <Ionicons name="fitness-outline" size={64} color="#6B7280" />
                <Text className="text-gray-400 text-lg mt-4 text-center">
                  Henüz hazır program eklenmemiş
                </Text>
                <Text className="text-gray-500 text-sm mt-2 text-center px-8">
                  Antrenörlerimiz tarafından program eklenene kadar bekleyiniz.
                </Text>
              </View>
            ) : (
              <View className="gap-4 mb-6">
                {hazirProgramlar.map((program) => (
                  <View
                    key={program.ProgramId}
                    className="bg-[#3A4857] rounded-xl p-5"
                  >
                    <View className="flex-row justify-between items-start mb-3">
                      <View className="flex-1">
                        <Text className="text-white text-lg font-bold mb-1">
                          {program.ProgramAdi}
                        </Text>
                        <View className="flex-row items-center gap-3">
                          <View className="flex-row items-center">
                            <Ionicons
                              name="fitness"
                              size={16}
                              color="#21BBD5"
                            />
                            <Text className="text-[#21BBD5] text-sm ml-1">
                              {program.Hareketler.length} hareket
                            </Text>
                          </View>
                          <View className="flex-row items-center">
                            <Ionicons name="time" size={16} color="#21BBD5" />
                            <Text className="text-[#21BBD5] text-sm ml-1">
                              {new Date(
                                program.OlusturulmaTarihi,
                              ).toLocaleDateString("tr-TR")}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    {/* Program Hareketleri */}
                    <View className="mb-4">
                      <Text className="text-gray-300 text-sm font-semibold mb-2">
                        Hareketler:
                      </Text>
                      <View className="flex-row flex-wrap gap-2">
                        {program.Hareketler.slice(0, 3).map(
                          (hareket, index) => (
                            <Text
                              key={index}
                              className="text-gray-400 text-xs bg-[#2A2C38] px-2 py-1 rounded"
                            >
                              {hareket.hareket_adi}
                            </Text>
                          ),
                        )}
                        {program.Hareketler.length > 3 && (
                          <Text className="text-[#21BBD5] text-xs bg-[#21BBD5]/20 px-2 py-1 rounded">
                            +{program.Hareketler.length - 3} daha
                          </Text>
                        )}
                      </View>
                    </View>

                    {/* Programı Ekle Butonu */}
                    <TouchableOpacity
                      onPress={() => handleSaveReadyProgram(program)}
                      disabled={loading}
                      className={`py-3 rounded-lg flex-row items-center justify-center ${
                        loading ? "bg-gray-500" : "bg-[#21BBD5]"
                      }`}
                    >
                      <Ionicons
                        name="add-circle-outline"
                        size={20}
                        color="white"
                      />
                      <Text className="text-white font-semibold ml-2">
                        {loading ? "Ekleniyor..." : "Programı Ekle"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Kendi Programını Oluştur Button */}
          <View className="px-6 pb-6 pt-4 bg-[#2A2C38] border-t border-[#3A4857]">
            <TouchableOpacity
              onPress={handleCreateCustomProgram}
              className="bg-[#3A4857] border-2 border-[#21BBD5] py-4 rounded-xl flex-row items-center justify-center"
            >
              <Ionicons name="create-outline" size={24} color="#21BBD5" />
              <Text className="text-[#21BBD5] text-lg font-semibold ml-2">
                Kendi Programını Oluştur
              </Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        // Hareket Seçimi Sayfası
        <>
          {/* Selection Mode Header */}
          <View className="px-6 py-4 bg-[#21BBD5]/10 border-b border-[#21BBD5]/30">
            <View className="flex-row items-center justify-between">
              <TouchableOpacity onPress={handleBackToPrograms}>
                <Ionicons name="arrow-back" size={24} color="#21BBD5" />
              </TouchableOpacity>
              <Text className="text-[#21BBD5] font-semibold">
                {selectedMovements.length} hareket seçildi
              </Text>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={handleCompleteSelection}
                  className="bg-[#21BBD5] px-4 py-2 rounded-lg"
                >
                  <Text className="text-white font-semibold">Tamamla</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {movements.length === 0 ? (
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
                  Admin tarafından hareket eklenene kadar bekleyiniz.
                </Text>
              </View>
            </ScrollView>
          ) : (
            <SectionList
              sections={groupedMovements}
              keyExtractor={(item, index) => item.HareketId + "-" + index}
              showsVerticalScrollIndicator={false}
              className="flex-1 px-4"
              renderItem={({ item: movement }) => {
                const isSelected = selectedMovements.some(
                  (m) => m.HareketId === movement.HareketId,
                );
                return (
                  <TouchableOpacity
                    onPress={() =>
                      isSelectionMode && handleMovementToggle(movement)
                    }
                    disabled={!isSelectionMode}
                    className={`bg-[#3A4857] rounded-lg p-4 mb-3 ${
                      isSelected ? "border-2 border-[#21BBD5]" : ""
                    }`}
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-1">
                        <View className="flex-row items-center flex-wrap mb-1">
                          <Text className="text-white font-semibold text-base mr-2">
                            {movement.HareketAdi}
                          </Text>
                          {/* Kategoriler */}
                          <View className="flex-row flex-wrap gap-1">
                            {movement.KategoriAdlari?.map((kategori, idx) => (
                              <View
                                key={idx}
                                className="bg-[#21BBD5]/20 px-2 py-1 rounded"
                              >
                                <Text className="text-[#21BBD5] text-xs font-semibold">
                                  {kategori}
                                </Text>
                              </View>
                            ))}
                          </View>
                        </View>

                        {movement.ZorlukSeviyesi && (
                          <Text className="text-gray-400 text-sm mt-1">
                            {movement.ZorlukSeviyesi}
                          </Text>
                        )}
                      </View>

                      {isSelectionMode && (
                        <View className="ml-3">
                          <Ionicons
                            name={
                              isSelected
                                ? "checkmark-circle"
                                : "radio-button-off"
                            }
                            size={24}
                            color={isSelected ? "#21BBD5" : "#6B7280"}
                          />
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              }}
              renderSectionHeader={({ section: { title } }) => (
                <View className="mt-6 mb-3">
                  <Text className="text-white text-lg font-bold">{title}</Text>
                  <View className="h-0.5 bg-[#21BBD5]/30 mt-2" />
                </View>
              )}
              contentContainerStyle={{ paddingBottom: 120 }}
            />
          )}
        </>
      )}

      {/* Program İsmi Modal */}
      <Modal
        visible={isNamingModalVisible}
        transparent={true}
        animationType="slide"
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-[#2A2C38] rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">
                Programa İsim Ver
              </Text>
              <TouchableOpacity onPress={() => setIsNamingModalVisible(false)}>
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <Text className="text-gray-300 text-sm mb-2">Program Adı *</Text>
              <TextInput
                value={programName}
                onChangeText={setProgramName}
                placeholder="Örn: Benim Göğüs Antrenmanım"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            <View className="mb-6">
              <Text className="text-gray-300 text-sm mb-2">
                Açıklama (Opsiyonel)
              </Text>
              <TextInput
                value={programDescription}
                onChangeText={setProgramDescription}
                placeholder="Program hakkında kısa açıklama"
                placeholderTextColor="#9CA3AF"
                multiline={true}
                numberOfLines={3}
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                textAlignVertical="top"
              />
            </View>

            <View className="mb-4">
              <Text className="text-gray-400 text-sm">
                {selectedMovements.length} hareket seçildi
              </Text>
            </View>

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setIsNamingModalVisible(false)}
                className="flex-1 bg-gray-600 py-4 rounded-xl"
              >
                <Text className="text-white text-center font-semibold">
                  İptal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveProgram}
                className="flex-1 bg-[#21BBD5] py-4 rounded-xl"
              >
                <Text className="text-white text-center font-semibold">
                  Kaydet
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <RoleBasedBottomNav role="member" activeTab="activity" />
    </View>
  );
}
