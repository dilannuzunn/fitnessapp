import React, { useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

const availableSpecialties = [
  "Functional Training",
  "HIIT",
  "Yoga",
  "Pilates",
  "Strength Training",
  "Nutrition Coaching",
  "Cardio Training",
  "Weight Loss",
  "Muscle Building",
  "Rehabilitation",
  "CrossFit",
  "Boxing",
];

const weekDays = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
];

const initialProfile = {
  name: "Ayşe Demir",
  email: "ayse.demir@fitnesscenter.com",
  phone: "0500 000 00 00",
  experience: "5 yıl",
  gender: "Kadın",
  birthDate: "15/03/1990",
  hourlyRate: "250",
  activeMembers: "32",
  experienceYears: "5",
  profileImage: null as string | null,
  specialties: [
    "Functional Training",
    "HIIT",
    "Yoga",
    "Pilates",
    "Strength Training",
    "Nutrition Coaching",
  ],
  certificates: "ACSM Certified Personal Trainer, Nutrition Specialist",
  availableDays: ["Pazartesi", "Perşembe", "Pazar"],
};

export default function HocaProfilScreen() {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [trainerProfile, setTrainerProfile] = useState(initialProfile);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    birthDate: "",
    gender: "",
    certificates: "",
    profileImage: null as string | null,
    specialties: [] as string[],
  });

  const resetEditForm = () => {
    const [firstName, lastName] = trainerProfile.name.split(" ");
    setEditForm({
      firstName: firstName || "",
      lastName: lastName || "",
      email: trainerProfile.email,
      phone: trainerProfile.phone,
      birthDate: trainerProfile.birthDate,
      gender: trainerProfile.gender,
      certificates: trainerProfile.certificates,
      profileImage: trainerProfile.profileImage,
      specialties: [...trainerProfile.specialties],
    });
  };

  const handleEditPress = () => {
    resetEditForm();
    setIsEditModalVisible(true);
  };

  const handleSaveProfile = () => {
    if (!editForm.firstName.trim() || !editForm.lastName.trim()) {
      Alert.alert("Hata", "Ad ve soyad alanları boş olamaz");
      return;
    }

    setTrainerProfile({
      ...trainerProfile,
      name: `${editForm.firstName.trim()} ${editForm.lastName.trim()}`,
      email: editForm.email,
      phone: editForm.phone,
      birthDate: editForm.birthDate,
      gender: editForm.gender,
      certificates: editForm.certificates,
      profileImage: editForm.profileImage,
      specialties: editForm.specialties,
    });

    Alert.alert("Başarılı", "Profil bilgileriniz güncellendi!");
    setIsEditModalVisible(false);
  };

  const toggleSpecialty = (specialty: string) => {
    setEditForm((prev) => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter((s) => s !== specialty)
        : [...prev.specialties, specialty],
    }));
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setEditForm({ ...editForm, profileImage: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert("Hata", "Fotoğraf seçilirken bir hata oluştu");
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Belirtilmemiş";
    const [day, month, year] = dateString.split("/");
    return `${day}.${month}.${year}`;
  };

  const getGenderImage = (gender: string) => {
    return gender?.toLowerCase().includes("kadın") ||
      gender?.toLowerCase().includes("woman")
      ? require("@/assets/images/woman.png")
      : require("@/assets/images/man.png");
  };

  const ProfileAvatar = ({ profile, size = "w-20 h-20" }: any) => (
    <View className={`${size} rounded-full overflow-hidden`}>
      <Image
        source={
          profile.profileImage
            ? { uri: profile.profileImage }
            : getGenderImage(profile.gender)
        }
        className={`${size} rounded-full`}
        resizeMode="cover"
      />
    </View>
  );

  const ProfileField = ({ icon, label, value }: any) => (
    <View className="flex-row items-center py-3">
      <Ionicons name={icon} size={20} color="#21BBD5" />
      <View className="ml-4 flex-1">
        <Text className="text-[#21BBD5] text-sm font-medium">{label}</Text>
        <Text className="text-white text-base">{value}</Text>
      </View>
    </View>
  );

  const TagGroup = ({ items, available, isSelectable, onToggle }: any) => (
    <View className="flex-row flex-wrap">
      {(available || items).map((item: string, index: number) => {
        const isSelected = available ? items.includes(item) : true;
        const isAvailable = !available || items.includes(item);

        const Component = isSelectable ? TouchableOpacity : View;
        const containerClass = available
          ? `rounded-full px-3 py-1 mr-2 mb-2 border ${
              isSelected
                ? "bg-[#4F93FF26] border-[#4F93FF4D]"
                : "bg-[#3A4857] border-[#3A4857]"
            }`
          : `rounded-full px-3 py-1 mr-2 mb-2 border ${
              isAvailable
                ? "bg-[#21BBD526] border-[#21BBD54D]"
                : "bg-[#6B728033] border-[#6B72804D]"
            }`;

        const textClass = available
          ? `text-xs ${isSelected ? "text-[#4F93FF]" : "text-gray-400"}`
          : `text-xs ${isAvailable ? "text-[#21BBD5]" : "text-[#6B7280]"}`;

        return (
          <Component
            key={index}
            onPress={isSelectable ? () => onToggle(item) : undefined}
            className={containerClass}
          >
            <Text className={textClass}>{item}</Text>
          </Component>
        );
      })}
    </View>
  );

  const FormInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType = "default",
    multiline = false,
  }: any) => (
    <View className="mb-6">
      <Text className="text-white text-sm font-medium mb-2">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        className="bg-[#3A4857] text-white p-4 rounded-xl"
      />
    </View>
  );

  const GenderSelector = () => (
    <View className="mb-6">
      <Text className="text-white text-sm font-medium mb-2">Cinsiyet</Text>
      <View className="flex-row gap-3">
        {["Erkek", "Kadın"].map((gender) => (
          <TouchableOpacity
            key={gender}
            onPress={() => setEditForm({ ...editForm, gender })}
            className={`flex-1 p-4 rounded-xl border ${
              editForm.gender === gender
                ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                : "bg-[#3A4857] border-[#3A4857]"
            }`}
          >
            <Text
              className={`text-center ${
                editForm.gender === gender ? "text-[#21BBD5]" : "text-white"
              }`}
            >
              {gender}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Profil" showBackButton={true} showMenuButton={false} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View className="items-center py-8 px-6">
          <View className="mb-4">
            <ProfileAvatar profile={trainerProfile} />
          </View>

          <Text className="text-white text-xl font-bold mb-1">
            {trainerProfile.name}
          </Text>
          <Text className="text-[#21BBD5] text-sm mb-1">Kişisel Antrenör</Text>
          <Text className="text-gray-400 text-xs">
            Başlangıç: 12.03.2019 • {trainerProfile.experience} deneyim
          </Text>

          <TouchableOpacity
            className="bg-[#21BBD5] px-6 py-2 rounded-full mt-4"
            onPress={handleEditPress}
          >
            <Text className="text-white text-sm font-medium">Düzenle</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View className="flex-row px-6 mb-8">
          {[
            { value: `₺${trainerProfile.hourlyRate}`, label: "Saatlik" },
            { value: trainerProfile.activeMembers, label: "Aktif Üye" },
            { value: `${trainerProfile.experienceYears}yo`, label: "Deneyim" },
          ].map(({ value, label }, index) => (
            <View key={index} className="flex-1 items-center">
              <Text className="text-white text-2xl font-bold">{value}</Text>
              <Text className="text-gray-400 text-sm">{label}</Text>
            </View>
          ))}
        </View>

        {/* Profile Details */}
        <View className="px-6 space-y-4">
          <ProfileField
            icon="person"
            label="Ad Soyad"
            value={trainerProfile.name}
          />
          <ProfileField
            icon="mail"
            label="E-posta"
            value={trainerProfile.email}
          />
          <ProfileField
            icon="trophy"
            label="Deneyim"
            value={`${trainerProfile.experience} deneyim`}
          />
          <ProfileField
            icon="calendar"
            label="Doğum tarihi"
            value={formatDate(trainerProfile.birthDate)}
          />
          <ProfileField
            icon="call"
            label="Telefon numarası"
            value={trainerProfile.phone}
          />

          {/* Uzmanlık Alanları */}
          <View className="flex-row items-start py-3">
            <Ionicons name="fitness" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Uzmanlık Alanları
              </Text>
              <TagGroup items={trainerProfile.specialties} />
            </View>
          </View>

          <ProfileField
            icon="school"
            label="Sertifikalar"
            value={trainerProfile.certificates}
          />

          {/* Müsaitlik Durumu */}
          <View className="flex-row items-start py-3">
            <Ionicons name="calendar-outline" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Müsaitlik Durumu
              </Text>
              <TagGroup
                items={trainerProfile.availableDays}
                available={weekDays}
              />
            </View>
          </View>

          {/* Bildirimler */}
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

        {/* Bottom Actions */}
        <View className="px-6 py-8 space-y-4">
          {[
            { icon: "shield-checkmark", text: "Privacy Policy" },
            { icon: "settings", text: "Ayarlar" },
          ].map(({ icon, text }, index) => (
            <TouchableOpacity
              key={index}
              className="flex-row items-center py-3"
            >
              <Ionicons name={icon as any} size={20} color="#21BBD5" />
              <Text className="text-[#21BBD5] text-base ml-4">{text}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Edit Modal */}
      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View className="flex-1 bg-[#2A2C38]">
          {/* Modal Header */}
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
            {/* Profile Photo */}
            <View className="items-center mb-6">
              <TouchableOpacity onPress={pickImage} className="relative">
                <ProfileAvatar profile={editForm} size="w-24 h-24" />
                <View className="absolute bottom-2 right-2 bg-[#21BBD5] rounded-full p-2">
                  <Ionicons name="camera" size={16} color="white" />
                </View>
              </TouchableOpacity>
              <Text className="text-[#21BBD5] text-sm mt-2">
                Fotoğrafı Değiştir
              </Text>
            </View>

            {/* Form Fields */}
            <FormInput
              label="Ad"
              value={editForm.firstName}
              onChangeText={(text: string) =>
                setEditForm({ ...editForm, firstName: text })
              }
              placeholder="Adınızı giriniz"
            />
            <FormInput
              label="Soyad"
              value={editForm.lastName}
              onChangeText={(text: string) =>
                setEditForm({ ...editForm, lastName: text })
              }
              placeholder="Soyadınızı giriniz"
            />
            <FormInput
              label="E-posta"
              value={editForm.email}
              onChangeText={(text: string) =>
                setEditForm({ ...editForm, email: text })
              }
              placeholder="email@example.com"
              keyboardType="email-address"
            />
            <FormInput
              label="Telefon"
              value={editForm.phone}
              onChangeText={(text: string) =>
                setEditForm({ ...editForm, phone: text })
              }
              placeholder="0500 000 00 00"
              keyboardType="phone-pad"
            />
            <FormInput
              label="Doğum Tarihi"
              value={editForm.birthDate}
              onChangeText={(text: string) =>
                setEditForm({ ...editForm, birthDate: text })
              }
              placeholder="GG/AA/YYYY"
            />

            <GenderSelector />

            {/* Uzmanlık Alanları */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-3">
                Uzmanlık Alanları
              </Text>
              <Text className="text-gray-400 text-xs mb-3">
                Seçtiğiniz alanlar profilinizde görünecek
              </Text>
              <TagGroup
                items={editForm.specialties}
                available={availableSpecialties}
                isSelectable={true}
                onToggle={toggleSpecialty}
              />
            </View>

            <FormInput
              label="Sertifikalar"
              value={editForm.certificates}
              onChangeText={(text: string) =>
                setEditForm({ ...editForm, certificates: text })
              }
              placeholder="Sertifikalarınızı giriniz"
              multiline={true}
            />
          </ScrollView>
        </View>
      </Modal>

      <RoleBasedBottomNav role="trainer" activeTab="profile" />
    </View>
  );
}
