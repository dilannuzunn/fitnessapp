import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useUserProfileStore } from "@/store/userProfileStore";

/* ================== SABİTLER ================== */
const API_BASE_URL = "http://10.0.2.2:5000";

export default function HocaProfilScreen() {
  /* ================== STATE TANIMLARI (FONKSİYON İÇİNDE OLMALI) ================== */

  // UserProfileStore hook'u
  const { updateProfile } = useUserProfileStore();

  // Debug için token durumunu kontrol et
  useEffect(() => {
    const checkTokens = async () => {
      const token1 = await AsyncStorage.getItem("token");
      const token2 = await AsyncStorage.getItem("authToken");
      const user = await AsyncStorage.getItem("authUser");
      console.log("🔍 DEBUG - token:", token1);
      console.log("🔍 DEBUG - authToken:", token2);
      console.log("🔍 DEBUG - authUser:", user);
    };
    checkTokens();
  }, []);

  // Profil State
  const [trainerProfile, setTrainerProfile] = useState({
    name: "",
    email: "",
    phone: "",
    experience: "",
    gender: "",
    birthDate: "",
    hourlyRate: "0",
    activeMembers: "0",
    experienceYears: "0",
    profileImage: null as string | null,
    specialties: [] as string[],
    certificates: "",
  });

  // Modal Görünürlük State
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  // Edit Form Type
  type EditFormKeys =
    | "Ad"
    | "Soyad"
    | "Email"
    | "Telefon"
    | "Cinsiyet"
    | "SertifikaYolu"
    | "Uzmanliklar";

  // Edit Form State
  const [editForm, setEditForm] = useState<Record<EditFormKeys, string>>({
    Ad: "",
    Soyad: "",
    Email: "",
    Telefon: "",
    Cinsiyet: "erkek",
    SertifikaYolu: "",
    Uzmanliklar: "",
  });

  /* ================== BACKEND BAĞLANTISI ================== */

  useEffect(() => {
    fetchTrainerProfile();
  }, []);

  const fetchTrainerProfile = async () => {
    try {
      // Doğru token key'ini kullan
      const token = await AsyncStorage.getItem("authToken");

      // Giriş yapan kullanıcının ID'sini al
      const userStr = await AsyncStorage.getItem("authUser");
      const user = userStr ? JSON.parse(userStr) : null;
      const userId = user?.kullanici_id || "17"; // fallback

      console.log("🔐 Token:", token);
      console.log("👤 User ID:", userId);

      const response = await fetch(
        `${API_BASE_URL}/api/admin/Antrenor/${userId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (!response.ok) {
        console.error("❌ API Error:", response.status, response.statusText);
        const errorText = await response.text();
        console.error("❌ Error details:", errorText);
        throw new Error(`Profil alınamadı: ${response.status}`);
      }

      const data = await response.json();
      console.log("✅ Profile data received:", data);
      mapBackendData(data);
    } catch (error) {
      console.error("❌ Fetch error:", error);
      Alert.alert("Hata", `Antrenör bilgileri yüklenemedi: ${error}`);
    }
  };

  const mapBackendData = (data: any) => {
    const profileData = {
      name: `${data.Ad} ${data.Soyad}`,
      email: data.Email,
      phone: data.Telefon,
      gender: data.Cinsiyet === "erkek" ? "Erkek" : "Kadın",
      birthDate: formatBackendDate(data.DogumTarihi),
      experience: `${data.AntrenorBilgi?.DeneyimYili || 0} yıl`,
      experienceYears: data.AntrenorBilgi?.DeneyimYili?.toString() || "0",
      hourlyRate: data.AntrenorBilgi?.SaatlikUcret?.toString() || "0",
      activeMembers: data.AntrenorBilgi?.AylikUyeKapasitesi?.toString() || "0",
      profileImage: data.Fotograf || null,
      specialties: data.AntrenorBilgi?.Uzmanliklar || [],
      certificates: data.AntrenorBilgi?.SertifikaYolu || "",
    };

    setTrainerProfile(profileData);

    // UserProfileStore'ı da güncelle
    updateProfile({
      name: profileData.name,
      email: profileData.email,
      gender: profileData.gender,
      birthDate: profileData.birthDate,
    });
  };

  const formatBackendDate = (isoDate: string) => {
    if (!isoDate) return "";
    const date = new Date(isoDate);
    return `${date.getDate().toString().padStart(2, "0")}/${(
      date.getMonth() + 1
    )
      .toString()
      .padStart(2, "0")}/${date.getFullYear()}`;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return dateStr;
  };

  // Profil yüklendiğinde formu doldur
  useEffect(() => {
    if (trainerProfile.name) {
      const [ad, soyad] = trainerProfile.name.split(" ");
      setEditForm({
        Ad: ad || "",
        Soyad: soyad || "",
        Email: trainerProfile.email,
        Telefon: trainerProfile.phone,
        Cinsiyet: trainerProfile.gender === "Erkek" ? "erkek" : "kadin",
        SertifikaYolu: trainerProfile.certificates,
        Uzmanliklar: trainerProfile.specialties.join(", "),
      });
    }
  }, [trainerProfile]);

  const updateTrainerProfile = async () => {
    try {
      // Doğru token key'ini kullan
      const token = await AsyncStorage.getItem("authToken");

      // User ID'yi al
      const userStr = await AsyncStorage.getItem("authUser");
      const user = userStr ? JSON.parse(userStr) : null;
      const userId = user?.kullanici_id || "17";

      // FormData ile multipart form data gönder
      const formData = new FormData();
      formData.append("Ad", editForm.Ad);
      formData.append("Soyad", editForm.Soyad);
      formData.append("Email", editForm.Email);
      formData.append("Telefon", editForm.Telefon);
      formData.append("Cinsiyet", editForm.Cinsiyet);
      formData.append("DogumTarihi", new Date().toISOString());

      // Uzmanlikları array olarak gönder (DTO'da List<String> bekliyor)
      const uzmanliklar = editForm.Uzmanliklar.split(",")
        .map((x) => x.trim())
        .filter((x) => x);
      uzmanliklar.forEach((uzmanlik, index) => {
        formData.append(`Uzmanlik[${index}]`, uzmanlik);
      });

      console.log("📤 Sending update request for user:", userId);

      const response = await fetch(
        `${API_BASE_URL}/api/admin/Antrenor/${userId}`,
        {
          method: "PUT",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            // multipart/form-data için Content-Type header'ını otomatik ayarla
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Update error:", response.status, errorText);
        throw new Error(`Update failed: ${response.status}`);
      }

      const result = await response.json();
      console.log("✅ Profile updated:", result);

      // UserProfileStore'ı da güncelle
      updateProfile({
        name: `${editForm.Ad} ${editForm.Soyad}`,
        email: editForm.Email,
      });

      Alert.alert("Başarılı", "Profil güncellendi");
      setIsEditModalVisible(false);
      fetchTrainerProfile();
    } catch (error) {
      console.error("❌ Update profile error:", error);
      Alert.alert(
        "Hata",
        `Profil güncellenemedi: ${error.message || "Bilinmeyen hata"}`
      );
    }
  };

  // Profil resmi seçme fonksiyonu
  const pickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Hata", "Galeri erişim izni gerekli!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Hata", "Resim seçiminde hata oluştu");
    }
  };

  // Profil resmini backend'e upload etme fonksiyonu
  const uploadProfileImage = async (imageUri: string) => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      const userStr = await AsyncStorage.getItem("authUser");
      const user = userStr ? JSON.parse(userStr) : null;
      const userId = user?.kullanici_id || "17";

      console.log("📸 Uploading image for user:", userId);

      // FormData ile resmi gönder - mevcut profil bilgileriyle birlikte
      const formData = new FormData();
      formData.append("Ad", editForm.Ad || trainerProfile.name.split(" ")[0]);
      formData.append(
        "Soyad",
        editForm.Soyad || trainerProfile.name.split(" ")[1]
      );
      formData.append("Email", editForm.Email || trainerProfile.email);
      formData.append("Telefon", editForm.Telefon || trainerProfile.phone);
      formData.append(
        "Cinsiyet",
        editForm.Cinsiyet ||
          (trainerProfile.gender === "Erkek" ? "erkek" : "kadin")
      );
      formData.append("DogumTarihi", new Date().toISOString());
      formData.append("FotografYolu", {
        uri: imageUri,
        type: "image/jpeg",
        name: "profile.jpg",
      } as any);

      const response = await fetch(
        `${API_BASE_URL}/api/admin/Antrenor/${userId}`,
        {
          method: "PUT",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            // multipart/form-data için Content-Type header'ını manuel ekleme
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Upload error details:", errorText);
        throw new Error(`Upload failed: ${response.status}`);
      }

      const data = await response.json();
      console.log("✅ Image uploaded:", data);

      // Profili yeniden yükle
      await fetchTrainerProfile();
      Alert.alert("Başarılı", "Profil resmi güncellendi!");
    } catch (error) {
      console.error("❌ Image upload error:", error);
      Alert.alert("Hata", "Profil resmi yüklenemedi");
    }
  };

  /* ================== UI BİLEŞENLERİ ================== */
  const getGenderImage = (gender: string) =>
    gender?.toLowerCase().includes("kadın")
      ? require("@/assets/images/woman.png")
      : require("@/assets/images/man.png");

  const ProfileAvatar = ({ profile, size = "w-20 h-20" }: any) => (
    <View
      className={`${size} rounded-full overflow-hidden border-2 border-[#21BBD5] mb-2`}
    >
      <Image
        source={
          profile.profileImage
            ? { uri: profile.profileImage }
            : getGenderImage(profile.gender)
        }
        className="w-full h-full"
        resizeMode="cover"
      />
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Profil" showBackButton showMenuButton={false} />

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
            onPress={() => setIsEditModalVisible(true)}
          >
            <Text className="text-white text-sm font-medium">Düzenle</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View className="flex-row px-6 mb-8">
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              ₺{trainerProfile.hourlyRate}
            </Text>
            <Text className="text-gray-400 text-sm">Saatlik</Text>
          </View>
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              {trainerProfile.activeMembers}
            </Text>
            <Text className="text-gray-400 text-sm">Aktif Üye</Text>
          </View>
          <View className="flex-1 items-center">
            <Text className="text-white text-2xl font-bold">
              {trainerProfile.experienceYears}yo
            </Text>
            <Text className="text-gray-400 text-sm">Deneyim</Text>
          </View>
        </View>

        {/* Profile Details */}
        <View className="px-6 space-y-4">
          <View className="flex-row items-center py-3">
            <Ionicons name="person" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Ad Soyad
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.name}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center py-3">
            <Ionicons name="mail" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                E-posta
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.email}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center py-3">
            <Ionicons name="trophy" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Deneyim
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.experience} deneyim
              </Text>
            </View>
          </View>
          <View className="flex-row items-center py-3">
            <Ionicons name="calendar" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Doğum tarihi
              </Text>
              <Text className="text-white text-base">
                {formatDate(trainerProfile.birthDate)}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center py-3">
            <Ionicons name="call" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Telefon numarası
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.phone}
              </Text>
            </View>
          </View>

          {/* Uzmanlık Alanları */}
          <View className="flex-row items-start py-3">
            <Ionicons name="fitness" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Uzmanlık Alanları
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {trainerProfile.specialties.length > 0 ? (
                  trainerProfile.specialties.map((item, index) => (
                    <View
                      key={index}
                      className="bg-[#21BBD5]/20 border border-[#21BBD5] rounded-lg px-3 py-1"
                    >
                      <Text className="text-[#21BBD5] text-xs">{item}</Text>
                    </View>
                  ))
                ) : (
                  <Text className="text-gray-500 text-sm">
                    Uzmanlık girilmemiş
                  </Text>
                )}
              </View>
            </View>
          </View>

          <View className="flex-row items-center py-3">
            <Ionicons name="school" size={20} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                Sertifikalar
              </Text>
              <Text className="text-white text-base">
                {trainerProfile.certificates || "-"}
              </Text>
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
      </ScrollView>

      {/* === MODAL (EN DIŞTA OLMALI) === */}
      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        transparent={false}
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
            <TouchableOpacity onPress={updateTrainerProfile}>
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
                <ProfileAvatar profile={trainerProfile} size="w-24 h-24" />
                <View className="absolute bottom-0 right-0 bg-[#21BBD5] w-8 h-8 rounded-full items-center justify-center">
                  <Ionicons name="camera" size={16} color="white" />
                </View>
              </TouchableOpacity>
              <Text className="text-gray-400 text-xs mt-2">
                Fotoğrafı değiştirmek için tıklayın
              </Text>
            </View>

            {/* Form Fields */}
            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">Ad</Text>
              <TextInput
                value={editForm.Ad}
                onChangeText={(t) => setEditForm({ ...editForm, Ad: t })}
                placeholder="Adınızı giriniz"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">Soyad</Text>
              <TextInput
                value={editForm.Soyad}
                onChangeText={(t) => setEditForm({ ...editForm, Soyad: t })}
                placeholder="Soyadınızı giriniz"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">Email</Text>
              <TextInput
                value={editForm.Email}
                onChangeText={(t) => setEditForm({ ...editForm, Email: t })}
                placeholder="email@example.com"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Telefon
              </Text>
              <TextInput
                value={editForm.Telefon}
                onChangeText={(t) => setEditForm({ ...editForm, Telefon: t })}
                placeholder="0500 000 00 00"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Cinsiyet
              </Text>
              <View className="flex-row space-x-4">
                <TouchableOpacity
                  className={`flex-1 p-4 rounded-xl border ${
                    editForm.Cinsiyet === "erkek"
                      ? "bg-[#21BBD5] border-[#21BBD5]"
                      : "bg-[#3A4857] border-[#3A4857]"
                  }`}
                  onPress={() =>
                    setEditForm({ ...editForm, Cinsiyet: "erkek" })
                  }
                >
                  <Text
                    className={`text-center font-medium ${
                      editForm.Cinsiyet === "erkek"
                        ? "text-white"
                        : "text-gray-400"
                    }`}
                  >
                    Erkek
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className={`flex-1 p-4 rounded-xl border ${
                    editForm.Cinsiyet === "kadin"
                      ? "bg-[#21BBD5] border-[#21BBD5]"
                      : "bg-[#3A4857] border-[#3A4857]"
                  }`}
                  onPress={() =>
                    setEditForm({ ...editForm, Cinsiyet: "kadin" })
                  }
                >
                  <Text
                    className={`text-center font-medium ${
                      editForm.Cinsiyet === "kadin"
                        ? "text-white"
                        : "text-gray-400"
                    }`}
                  >
                    Kadın
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Sertifikalar
              </Text>
              <TextInput
                value={editForm.SertifikaYolu}
                onChangeText={(t) =>
                  setEditForm({ ...editForm, SertifikaYolu: t })
                }
                placeholder="Sertifikalarınızı giriniz"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                multiline
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-sm font-medium mb-2">
                Uzmanlıklar (virgülle ayırın)
              </Text>
              <TextInput
                value={editForm.Uzmanliklar}
                onChangeText={(t) =>
                  setEditForm({ ...editForm, Uzmanliklar: t })
                }
                placeholder="Uzmanlık alanlarınızı giriniz"
                placeholderTextColor="#9CA3AF"
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                multiline
              />
            </View>

            {/* NOT: Saatlik Ücret, Deneyim Yılı ve Aylık Üye Kapasitesi alanları kaldırıldı */}
          </ScrollView>
        </View>
      </Modal>

      <RoleBasedBottomNav role="trainer" activeTab="profile" />
    </View>
  );
}
