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
import { useUserProfileStore } from "@/store/userProfileStore";
import { useMemberStore } from "@/store/memberStore";

export default function UyeProfiliScreen() {
  const { profile, updateProfile } = useUserProfileStore();
  const { members, updateMember } = useMemberStore();

  const getMemberByPhone = (phone: string) => {
    const normalizedPhone = phone.replace(/\s/g, "");
    return members.find(
      (member) => member.Telefon?.replace(/\s/g, "") === normalizedPhone
    );
  };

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
  });

  const handleEditPress = () => {
    // İsim bölme işlemi
    const nameParts = (profile.name || "").split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    // Mevcut profil bilgilerini form'a yükle
    setEditForm({
      firstName,
      lastName,
      email: profile.email || "",
      phone: profile.phone || "",
      birthDate: profile.birthDate || "",
      gender: profile.gender || "",
      weight: profile.weight || "",
      height: profile.height || "",
    });
    setIsEditModalVisible(true);
  };

  const handleSaveProfile = () => {
    // Validation
    if (!editForm.firstName.trim()) {
      Alert.alert("Hata", "Ad alanı boş olamaz");
      return;
    }
    if (!editForm.lastName.trim()) {
      Alert.alert("Hata", "Soyad alanı boş olamaz");
      return;
    }

    // Ad ve soyadı birleştir
    const fullName = `${editForm.firstName.trim()} ${editForm.lastName.trim()}`;
    const profileData = {
      ...editForm,
      name: fullName,
    };

    // UserProfile context'ini güncelle
    updateProfile(profileData);

    // Eğer phone ile eşleşen member varsa admin panelindeki veriyi de güncelle
    if (profile.phone) {
      const existingMember = getMemberByPhone(profile.phone);
      if (existingMember && existingMember.UyeId) {
        updateMember(existingMember.UyeId, {
          ...profileData,
          weight: editForm.weight,
          height: editForm.height,
        });
      }
    }

    Alert.alert("Başarılı", "Profil bilgileriniz güncellendi");
    setIsEditModalVisible(false);
  };

  console.log("Üye Profili Screen - Profile gender:", profile.gender);
  console.log("Üye Profili Screen - Full profile:", profile);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Belirtilmemiş";
    const [day, month, year] = dateString.split("/");
    return `${day}.${month}.${year}`;
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Profil" showBackButton={true} showMenuButton={false} />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View className="items-center py-8 px-6">
          {/* Avatar */}
          <View className="w-20 h-20 rounded-full mb-4 overflow-hidden">
            <Image
              source={
                profile.gender &&
                (profile.gender.toLowerCase() === "kadın" ||
                  profile.gender.toLowerCase() === "woman")
                  ? require("@/assets/images/woman.png")
                  : require("@/assets/images/man.png")
              }
              className="w-20 h-20 rounded-full"
              resizeMode="cover"
            />
          </View>

          {/* Name and Package */}
          <Text className="text-white text-xl font-bold mb-1">
            {profile.name}
          </Text>
          <Text className="text-[#21BBD5] text-sm mb-1">Premium Paket</Text>
          <Text className="text-gray-400 text-xs">
            Kalan 30 gün • Bitiş 12.10.2025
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
              {profile.height ? `${profile.height}cm` : ""}
            </Text>
            <Text className="text-gray-400 text-sm">Boy</Text>
          </View>
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              {profile.weight ? `${profile.weight}kg` : ""}
            </Text>
            <Text className="text-gray-400 text-sm">Kilo</Text>
          </View>
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              {profile.age ? `${profile.age}yo` : ""}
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
              <Text className="text-white text-base">{profile.name}</Text>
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
                {profile.email || ""}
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
                {profile.gender &&
                (profile.gender.toLowerCase() === "kadın" ||
                  profile.gender.toLowerCase() === "woman")
                  ? "Kadın"
                  : profile.gender &&
                    (profile.gender.toLowerCase() === "erkek" ||
                      profile.gender.toLowerCase() === "man")
                  ? "Erkek"
                  : profile.gender || "Belirtilmemiş"}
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
                {formatDate(profile.birthDate) || "19.08.1999"}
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
                {profile.phone || "0507 302 16 01"}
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
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                E-posta
              </Text>
              <TextInput
                value={editForm.email}
                onChangeText={(text) =>
                  setEditForm({ ...editForm, email: text })
                }
                placeholder="email@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            {/* Telefon */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Telefon
              </Text>
              <TextInput
                value={editForm.phone}
                onChangeText={(text) =>
                  setEditForm({ ...editForm, phone: text })
                }
                placeholder="0507 302 16 01"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            {/* Doğum Tarihi */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Doğum Tarihi
              </Text>
              <TextInput
                value={editForm.birthDate}
                onChangeText={(text) =>
                  setEditForm({ ...editForm, birthDate: text })
                }
                placeholder="GG/AA/YYYY"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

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
                onChangeText={(text) =>
                  setEditForm({ ...editForm, weight: text })
                }
                placeholder="65"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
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
                onChangeText={(text) =>
                  setEditForm({ ...editForm, height: text })
                }
                placeholder="175"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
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
