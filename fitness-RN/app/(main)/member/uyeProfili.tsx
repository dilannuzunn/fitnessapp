import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useMemberProfileStore } from "@/store/member/memberProfileStore";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import EmailInput from "@/components/EmailInput";
import BirthDateInput from "@/components/BirthDateInput";
import {
  formatGenderForDisplay,
  formatGenderForBackend,
  getGenderAvatar,
  getGenderDisplayText,
} from "@/utils/genderHelper";
import { validateEmail, validatePhoneNumber } from "@/utils/validationHelper";
import * as ImagePicker from "expo-image-picker";

export default function UyeProfiliScreen() {
  const { profile, loading, loadProfile, updateProfile } =
    useMemberProfileStore();

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    console.log("=== Member Screen Profile ===");
    console.log("Full Profile Object:", JSON.stringify(profile, null, 2));
    console.log("Name:", profile.name);
    console.log("Package:", profile.package);
    console.log("Status:", profile.status);
    console.log("Remaining Days:", profile.remainingDays);
    console.log("Total Visits:", profile.totalVisits);
    console.log("Height:", profile.height);
    console.log("Weight:", profile.weight);
    console.log("ProfilePhoto:", profile.profilePhoto);
  }, [profile]);

  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    birthDate: "",
    gender: "",
    weight: "",
    height: "",
    profilePhoto: null as string | null,
  });

  const handleEditPress = () => {
    // İsim bölme işlemi
    const nameParts = (profile.name || "").split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    // Cinsiyet formatını düzenle (backend -> UI format)
    const genderDisplay = formatGenderForDisplay(profile.gender);

    // Doğum tarihi formatını düzenle (ISO -> DD.MM.YYYY)
    let birthDateDisplay = "";
    if (profile.birthDate) {
      // Eğer zaten DD.MM.YYYY formatındaysa kullan
      if (profile.birthDate.includes(".")) {
        birthDateDisplay = profile.birthDate;
      } else {
        // ISO formatı ise dönüştür
        const date = new Date(profile.birthDate);
        if (!isNaN(date.getTime())) {
          const day = String(date.getDate()).padStart(2, "0");
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const year = date.getFullYear();
          birthDateDisplay = `${day}.${month}.${year}`;
        }
      }
    }

    // Mevcut profil bilgilerini form'a yükle
    setEditForm({
      firstName,
      lastName,
      email: profile.email || "",
      phone: profile.phone || "",
      birthDate: birthDateDisplay,
      gender: genderDisplay,
      weight: profile.weight?.toString() || "",
      height: profile.height?.toString() || "",
      profilePhoto: profile.profilePhoto || null,
    });
    setIsEditModalVisible(true);
  };

  const handlePickImage = async () => {
    // İzin kontrolü
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "İzin Gerekli",
        "Fotoğraf seçmek için galeri erişim izni gerekiyor.",
      );
      return;
    }

    // Galeri veya Kamera seçim modalı
    Alert.alert("Profil Fotoğrafı", "Fotoğraf nereden yüklensin?", [
      {
        text: "Galeri",
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

          if (!result.canceled && result.assets[0]) {
            setEditForm({ ...editForm, profilePhoto: result.assets[0].uri });
          }
        },
      },
      {
        text: "Kamera",
        onPress: async () => {
          const cameraStatus =
            await ImagePicker.requestCameraPermissionsAsync();

          if (cameraStatus.status !== "granted") {
            Alert.alert(
              "İzin Gerekli",
              "Fotoğraf çekmek için kamera erişim izni gerekiyor.",
            );
            return;
          }

          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

          if (!result.canceled && result.assets[0]) {
            setEditForm({ ...editForm, profilePhoto: result.assets[0].uri });
          }
        },
      },
      {
        text: "İptal",
        style: "cancel",
      },
    ]);
  };

  const handleSaveProfile = async () => {
    // Validation
    if (!editForm.firstName.trim()) {
      Alert.alert("Hata", "Ad alanı boş olamaz");
      return;
    }
    if (!editForm.lastName.trim()) {
      Alert.alert("Hata", "Soyad alanı boş olamaz");
      return;
    }

    // Email validasyonu
    if (editForm.email && !validateEmail(editForm.email)) {
      Alert.alert("Hata", "Lütfen geçerli bir e-posta adresi giriniz");
      return;
    }

    // Telefon validasyonu
    if (editForm.phone && !validatePhoneNumber(editForm.phone)) {
      Alert.alert("Hata", "Lütfen geçerli bir telefon numarası giriniz");
      return;
    }

    // Ad ve soyadı birleştir
    const fullName = `${editForm.firstName.trim()} ${editForm.lastName.trim()}`;

    // Cinsiyet enum formatına çevir (UI -> Backend format)
    const genderEnum = formatGenderForBackend(editForm.gender);

    // Fotoğraf dosya yolu (URI olarak, FormData'ya raw verilecek)
    const profilePhotoUri = editForm.profilePhoto || undefined;

    const success = await updateProfile({
      name: fullName,
      email: editForm.email,
      phone: editForm.phone,
      birthDate: editForm.birthDate,
      gender: genderEnum,
      weight: editForm.weight || undefined,
      height: editForm.height || undefined,
      profilePhoto: profilePhotoUri,
    });

    if (success) {
      Alert.alert("Başarılı", "Profil bilgileriniz güncellendi");
      setIsEditModalVisible(false);
      // Form state'ini temizle
      setEditForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        birthDate: "",
        gender: "",
        weight: "",
        height: "",
        profilePhoto: null,
      });
      // Güncellenmiş profil bilgilerini backend'den yükle (cache refresh)
      await loadProfile();
    } else {
      Alert.alert("Hata", "Profil güncellenirken bir hata oluştu");
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";

    // Backend'den ISO format gelebilir (2024-01-01T00:00:00)
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}.${month}.${year}`;
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Profil" showBackButton={true} showMenuButton={false} />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#21BBD5" />
          <Text className="text-gray-400 mt-4">Profil yükleniyor...</Text>
        </View>
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <View className="items-center py-8 px-6">
            {/* Avatar */}
            <View className="w-20 h-20 rounded-full mb-4 overflow-hidden bg-gray-700">
              {profile.profilePhoto ? (
                <Image
                  source={{ uri: profile.profilePhoto }}
                  style={{ width: 80, height: 80 }}
                  resizeMode="cover"
                  onLoad={() =>
                    console.log(
                      "✅ Photo loaded successfully:",
                      profile.profilePhoto,
                    )
                  }
                  onError={(error) =>
                    console.log("❌ Photo load error:", error)
                  }
                />
              ) : (
                <Image
                  source={
                    getGenderAvatar(profile.gender) === "woman"
                      ? require("@/assets/images/woman.png")
                      : require("@/assets/images/man.png")
                  }
                  style={{ width: 80, height: 80 }}
                  resizeMode="cover"
                />
              )}
            </View>

            {/* Name and Package */}
            <Text className="text-white text-xl font-bold mb-1">
              {profile.name || "Üye"}
            </Text>
            <Text className="text-[#21BBD5] text-sm mb-1">
              {profile.package || "Paket Yok"}
            </Text>
            <Text className="text-gray-400 text-xs">
              Kalan {profile.remainingDays || 0} gün • Toplam{" "}
              {profile.totalVisits || 0} giriş
            </Text>

            {/* Edit Button */}
            <TouchableOpacity
              className="bg-[#21BBD5] px-6 py-2 rounded-full mt-4"
              onPress={handleEditPress}
            >
              <Text className="text-white text-sm font-medium">Düzenle</Text>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View className="flex-row px-6 mb-8">
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {profile.height && !isNaN(Number(profile.height))
                  ? `${profile.height}cm`
                  : "-"}
              </Text>
              <Text className="text-gray-400 text-sm">Boy</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {profile.weight && !isNaN(Number(profile.weight))
                  ? `${profile.weight}kg`
                  : "-"}
              </Text>
              <Text className="text-gray-400 text-sm">Kilo</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">
                {profile.age && !isNaN(Number(profile.age))
                  ? `${profile.age}yo`
                  : "-"}
              </Text>
              <Text className="text-gray-400 text-sm">Yaş</Text>
            </View>
          </View>

          {/* Profile Details */}
          <View className="px-6 space-y-4">
            {/* Ad Soyad */}
            <View className="flex-row items-center py-3">
              <Ionicons name="person" size={20} color="#21BBD5" />
              <View className="ml-4 flex-1">
                <Text className="text-[#21BBD5] text-sm font-medium">
                  Ad Soyad
                </Text>
                <Text className="text-white text-base">
                  {profile.name || "-"}
                </Text>
              </View>
            </View>

            {/* E-posta */}
            <View className="flex-row items-center py-3">
              <Ionicons name="mail" size={20} color="#21BBD5" />
              <View className="ml-4 flex-1">
                <Text className="text-[#21BBD5] text-sm font-medium">
                  E-posta
                </Text>
                <Text className="text-white text-base">
                  {profile.email || "-"}
                </Text>
              </View>
            </View>

            {/* Cinsiyet */}
            <View className="flex-row items-center py-3">
              <Ionicons name="male-female" size={20} color="#21BBD5" />
              <View className="ml-4 flex-1">
                <Text className="text-[#21BBD5] text-sm font-medium">
                  Cinsiyet
                </Text>
                <Text className="text-white text-base">
                  {getGenderDisplayText(profile.gender)}
                </Text>
              </View>
            </View>

            {/* Doğum tarihi */}
            <View className="flex-row items-center py-3">
              <Ionicons name="calendar" size={20} color="#21BBD5" />
              <View className="ml-4 flex-1">
                <Text className="text-[#21BBD5] text-sm font-medium">
                  Doğum tarihi
                </Text>
                <Text className="text-white text-base">
                  {formatDate(profile.birthDate)}
                </Text>
              </View>
            </View>

            {/* Telefon numarası */}
            <View className="flex-row items-center py-3">
              <Ionicons name="call" size={20} color="#21BBD5" />
              <View className="ml-4 flex-1">
                <Text className="text-[#21BBD5] text-sm font-medium">
                  Telefon numarası
                </Text>
                <Text className="text-white text-base">
                  {profile.phone || "-"}
                </Text>
              </View>
            </View>

            {/* Bildirimler açık/kapalı */}
            <View className="flex-row items-center justify-between py-3">
              <View className="flex-row items-center flex-1">
                <Ionicons name="notifications" size={20} color="#21BBD5" />
                <View className="ml-4">
                  <Text className="text-[#21BBD5] text-sm font-medium">
                    Bildirimler aç/kapat
                  </Text>
                </View>
              </View>
              <View className="w-12 h-6 bg-[#21BBD5] rounded-full p-1">
                <View className="w-4 h-4 bg-white rounded-full ml-auto" />
              </View>
            </View>
          </View>
        </ScrollView>
      )}

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View className="flex-1 bg-[#2A2C38]">
          <View className="flex-row items-center justify-between p-4 border-b border-[#3A4857]">
            <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-lg font-semibold">
              Profili Düzenle
            </Text>
            <TouchableOpacity onPress={handleSaveProfile}>
              <Text className="text-[#21BBD5] text-base font-medium">
                Kaydet
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 px-6 py-4"
            showsVerticalScrollIndicator={false}
          >
            {/* Profile Photo Picker */}
            <View className="items-center mb-8">
              <TouchableOpacity onPress={handlePickImage} className="relative">
                <View className="w-24 h-24 rounded-full overflow-hidden bg-[#3A4857]">
                  {editForm.profilePhoto ? (
                    <Image
                      source={{ uri: editForm.profilePhoto }}
                      style={{ width: 96, height: 96 }}
                      resizeMode="cover"
                      onLoad={() =>
                        console.log(
                          "✅ Edit modal photo loaded:",
                          editForm.profilePhoto,
                        )
                      }
                      onError={(error) =>
                        console.log("❌ Edit modal photo error:", error)
                      }
                    />
                  ) : (
                    <Image
                      source={
                        getGenderAvatar(editForm.gender) === "woman"
                          ? require("@/assets/images/woman.png")
                          : require("@/assets/images/man.png")
                      }
                      style={{ width: 96, height: 96 }}
                      resizeMode="cover"
                    />
                  )}
                </View>
                <View className="absolute bottom-0 right-0 bg-[#21BBD5] w-8 h-8 rounded-full items-center justify-center">
                  <Ionicons name="camera" size={16} color="white" />
                </View>
              </TouchableOpacity>
              <Text className="text-gray-400 text-xs mt-2">
                Fotoğrafı değiştirmek için tıklayın
              </Text>
            </View>

            {/* Ad */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">Ad</Text>
              <TextInput
                value={editForm.firstName}
                onChangeText={(text) =>
                  setEditForm({ ...editForm, firstName: text })
                }
                placeholder="Adınızı giriniz"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            {/* Soyad */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">Soyad</Text>
              <TextInput
                value={editForm.lastName}
                onChangeText={(text) =>
                  setEditForm({ ...editForm, lastName: text })
                }
                placeholder="Soyadınızı giriniz"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            {/* Email */}
            <EmailInput
              value={editForm.email}
              onChangeText={(text) => setEditForm({ ...editForm, email: text })}
              label="E-posta"
              placeholder="email@example.com"
              showValidation={true}
              editable={false}
            />

            {/* Telefon */}
            <PhoneNumberInput
              value={editForm.phone}
              onChangeText={(text) => setEditForm({ ...editForm, phone: text })}
              label="Telefon"
              placeholder="0555 555 55 55"
              showValidation={true}
            />

            {/* Doğum Tarihi */}
            <BirthDateInput
              value={editForm.birthDate}
              onChangeText={(text) =>
                setEditForm({ ...editForm, birthDate: text })
              }
              label="Doğum Tarihi"
              placeholder="DD.MM.YYYY"
            />

            {/* Cinsiyet */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Cinsiyet
              </Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setEditForm({ ...editForm, gender: "Erkek" })}
                  className={`flex-1 p-4 rounded-xl border ${
                    editForm.gender === "Erkek"
                      ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                      : "bg-[#3A4857] border-[#3A4857]"
                  }`}
                >
                  <Text
                    className={`text-center ${
                      editForm.gender === "Erkek"
                        ? "text-[#21BBD5]"
                        : "text-white"
                    }`}
                  >
                    Erkek
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setEditForm({ ...editForm, gender: "Kadın" })}
                  className={`flex-1 p-4 rounded-xl border ${
                    editForm.gender === "Kadın"
                      ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                      : "bg-[#3A4857] border-[#3A4857]"
                  }`}
                >
                  <Text
                    className={`text-center ${
                      editForm.gender === "Kadın"
                        ? "text-[#21BBD5]"
                        : "text-white"
                    }`}
                  >
                    Kadın
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Kilo */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Kilo (kg)
              </Text>
              <TextInput
                value={editForm.weight}
                onChangeText={(text) => {
                  // Sadece sayı ve nokta girişine izin ver
                  const cleaned = text.replace(/[^0-9.]/g, "");
                  // Birden fazla nokta olmasın
                  const parts = cleaned.split(".");
                  const formatted =
                    parts.length > 2
                      ? parts[0] + "." + parts.slice(1).join("")
                      : cleaned;
                  setEditForm({ ...editForm, weight: formatted });
                }}
                placeholder="65.5"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            {/* Boy */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Boy (cm)
              </Text>
              <TextInput
                value={editForm.height}
                onChangeText={(text) => {
                  // Sadece sayı girişine izin ver
                  const cleaned = text.replace(/[^0-9]/g, "");
                  setEditForm({ ...editForm, height: cleaned });
                }}
                placeholder="175"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      <RoleBasedBottomNav role="member" activeTab="profile" />
    </View>
  );
}
