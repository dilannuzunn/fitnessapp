import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from "react-native";
import { Text } from "./Text";
import { Ionicons } from "@expo/vector-icons";
import { type Movement } from "@/services/shared/hareketService";

interface EditMovementModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (movement: Movement) => void;
  movement?: Movement;
  categories: string[];
  isNew?: boolean;
}

const defaultCategories = [
  "Göğüs",
  "Sırt",
  "Bacak",
  "Kalça",
  "Omuz",
  "Kol",
  "Karın",
  "Kardiyo",
];

export default function EditMovementModal({
  visible,
  onClose,
  onSave,
  movement,
  categories,
  isNew = true,
}: EditMovementModalProps) {
  const [name, setName] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState("orta");
  const [description, setDescription] = useState("");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (movement) {
      setName(movement.name);
      setSelectedCategories(movement.categories || []);
      setDifficulty(movement.difficulty || "orta");
      setDescription(movement.description || "");
      setSets(movement.sets?.toString() || "");
      setReps(movement.reps?.toString() || "");
    } else {
      setName("");
      setSelectedCategories([]);
      setDifficulty("orta");
      setDescription("");
      setSets("");
      setReps("");
      setNewCategory("");
    }
    setErrors({});
  }, [visible, movement]);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = "Hareket adı gereklidir";
    }

    if (selectedCategories.length === 0) {
      newErrors.category = "En az bir kategori seçimi gereklidir";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const newMovement: Movement = {
      id: movement?.id || "",
      name: name.trim(),
      categories: selectedCategories,
      difficulty: difficulty,
      description: description.trim(),
      sets: sets ? parseInt(sets) : undefined,
      reps: reps ? parseInt(reps) : undefined,
    };

    onSave(newMovement);
  };

  const availableCategories = Array.from(
    new Set([...defaultCategories, ...categories]),
  ).sort();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-[#2A2C38] rounded-t-3xl p-6 pb-8">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-white text-xl font-bold">
              {isNew ? "Yeni Hareket Ekle" : "Hareket Düzenle"}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color="white" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Hareket Adı */}
            <View className="mb-5">
              <Text className="text-white text-sm font-semibold mb-2">
                Hareket Adı
              </Text>
              <TextInput
                className={`bg-[#3A4857] text-white px-4 py-3 rounded-lg border ${
                  errors.name ? "border-red-500" : "border-transparent"
                }`}
                placeholder="Benchpress, Squat, vb."
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={setName}
              />
              {errors.name && (
                <Text className="text-red-500 text-xs mt-1">{errors.name}</Text>
              )}
            </View>

            {/* Kategori */}
            <View className="mb-5">
              <Text className="text-white text-sm font-semibold mb-2">
                Kategori (Birden fazla seçebilirsiniz)
              </Text>
              <View className="bg-[#3A4857] rounded-lg p-3 border border-transparent mb-3">
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="flex-row"
                >
                  <View className="flex-row gap-2">
                    {availableCategories.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        className={`px-4 py-2 rounded-full ${
                          selectedCategories.includes(cat)
                            ? "bg-[#21BBD5]"
                            : "bg-[#4A5568]"
                        }`}
                        onPress={() => toggleCategory(cat)}
                      >
                        <Text
                          className={`text-sm font-medium ${
                            selectedCategories.includes(cat)
                              ? "text-white"
                              : "text-gray-400"
                          }`}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Yeni Kategori Ekle */}
              <View className="flex-row gap-2 items-center">
                <TextInput
                  className="flex-1 bg-[#3A4857] text-white px-4 py-2 rounded-lg border border-transparent"
                  placeholder="Yeni kategori ekle"
                  placeholderTextColor="#9CA3AF"
                  value={newCategory}
                  onChangeText={setNewCategory}
                />
                <TouchableOpacity
                  className="bg-[#21BBD5] px-4 py-2 rounded-lg"
                  onPress={() => {
                    if (
                      newCategory.trim() &&
                      !selectedCategories.includes(newCategory.trim())
                    ) {
                      setSelectedCategories([
                        ...selectedCategories,
                        newCategory.trim(),
                      ]);
                      setNewCategory("");
                    }
                  }}
                >
                  <Ionicons name="add" size={20} color="white" />
                </TouchableOpacity>
              </View>
              {errors.category && (
                <Text className="text-red-500 text-xs mt-1">
                  {errors.category}
                </Text>
              )}
            </View>

            {/* Zorluk Seviyesi */}
            <View className="mb-5">
              <Text className="text-white text-sm font-semibold mb-2">
                Zorluk Seviyesi
              </Text>
              <View className="flex-row gap-3">
                {["kolay", "orta", "zor"].map((level) => (
                  <TouchableOpacity
                    key={level}
                    className={`flex-1 py-3 rounded-lg ${
                      difficulty === level ? "bg-[#21BBD5]" : "bg-[#3A4857]"
                    }`}
                    onPress={() => setDifficulty(level)}
                  >
                    <Text
                      className={`text-center font-medium capitalize ${
                        difficulty === level ? "text-white" : "text-gray-400"
                      }`}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Açıklama */}
            <View className="mb-6">
              <Text className="text-white text-sm font-semibold mb-2">
                Açıklama (Opsiyonel)
              </Text>
              <TextInput
                className="bg-[#3A4857] text-white px-4 py-3 rounded-lg border border-transparent"
                placeholder="Hareket hakkında bilgi..."
                placeholderTextColor="#9CA3AF"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Set ve Tekrar Sayısı */}
            <View className="flex-row gap-4 mb-6">
              {/* Set Sayısı */}
              <View className="flex-1">
                <Text className="text-white text-sm font-semibold mb-2">
                  Set Sayısı (Opsiyonel)
                </Text>
                <TextInput
                  className="bg-[#3A4857] text-white px-4 py-3 rounded-lg border border-transparent"
                  placeholder="Örn: 3"
                  placeholderTextColor="#9CA3AF"
                  value={sets}
                  onChangeText={setSets}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>

              {/* Tekrar Sayısı */}
              <View className="flex-1">
                <Text className="text-white text-sm font-semibold mb-2">
                  Tekrar Sayısı (Opsiyonel)
                </Text>
                <TextInput
                  className="bg-[#3A4857] text-white px-4 py-3 rounded-lg border border-transparent"
                  placeholder="Örn: 10"
                  placeholderTextColor="#9CA3AF"
                  value={reps}
                  onChangeText={setReps}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
            </View>

            {/* Kaydet Butonu */}
            <TouchableOpacity
              onPress={handleSave}
              className="bg-[#21BBD5] py-3 rounded-lg items-center mb-3"
            >
              <Text className="text-white font-bold text-lg">Kaydet</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="bg-[#3A4857] py-3 rounded-lg items-center"
            >
              <Text className="text-gray-400 font-semibold text-lg">İptal</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
