import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useUserProfileStore } from "@/store/userProfileStore";
import { useTrainerProfileStore } from "@/store/trainer/trainerProfileStore";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import EmailInput from "@/components/EmailInput";
import { validateEmail, validatePhoneNumber } from "@/utils/validationHelper";

/* ================== SABİTLER ================== */

export default function HocaProfilScreen() {
  /* ================== STATE TANIMLARI (FONKSİYON İÇİNDE OLMALI) ================== */

  // Store hooks
  const { updateProfile: updateUserProfile } = useUserProfileStore();
  const {
    profile: trainerProfile,
    loading,
    loadProfile,
    updateProfile: updateTrainerProfile,
    uploadProfileImage: uploadImage,
  } = useTrainerProfileStore();

  // Modal Görünürlük State
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  // Edit Form Type
  type EditFormFields = {
    Ad: string;
    Soyad: string;
    Email: string;
    Telefon: string;
    Cinsiyet: string;
    SertifikaYolu: string;
  };

  // Edit Form State
  const [editForm, setEditForm] = useState<EditFormFields>({
    Ad: "",
    Soyad: "",
    Email: "",
    Telefon: "",
    Cinsiyet: "erkek",
    SertifikaYolu: "",
  });

  // Uzmanlıklar için ayrı state (array)
  const [uzmanliklar, setUzmanliklar] = useState<string[]>([]);

  // Çalışma günleri için state
  const [calismaGunleri, setCalismaGunleri] = useState<string[]>([]);

  // Uzmanlık alanı arama için state
  const [uzmanlikSearch, setUzmanlikSearch] = useState<string>("");
  const availableSpecialties = [
    "Kilo Verme",
    "Kas Yapımı",
    "Kardio",
    "Yoga",
    "Pilates",
    "Fonksiyonel Antrenman",
    "Crossfit",
    "Beslenme Koçluğu",
    "Rehabilitasyon",
    "Esneklik ve Mobilite",
    "Yüksek Yoğunluklu Antrenman (HIIT)",
    "Güç Antrenmanı",
    "Aerobik",
    "Zumba",
    "Spinning",
    "TRX",
    "Kettlebell",
    "Boks",
    "Kickboks",
    "Muay Thai",
    "Yüzme Antrenmanı",
    "Koşu Koçluğu",
    "Triatlon Antrenmanı",
    "Hamilelik ve Postpartum",
    "Yaşlılar için Antrenman",
    "Çocuklar için Antrenman",
    "Spor Performansı",
    "Yaralanma Sonrası İyileşme",
    "Duruş Düzeltme",
    "Ağırlık Kaldırma (Weightlifting)",
  ];

  // Sertifika PDF için state
  const [selectedPdfUri, setSelectedPdfUri] = useState<string | null>(null);
  const [selectedPdfName, setSelectedPdfName] = useState<string>("");

  /* ================== BACKEND BAĞLANTISI ================== */

  useEffect(() => {
    loadProfile();
  }, []);

  // Profil yüklendiğinde formu doldur
  useEffect(() => {
    if (trainerProfile) {
      const [ad, soyad] = trainerProfile.name.split(" ");
      setEditForm({
        Ad: ad || "",
        Soyad: soyad || "",
        Email: trainerProfile.email,
        Telefon: trainerProfile.phone,
        Cinsiyet: trainerProfile.gender === "Erkek" ? "erkek" : "kadin",
        SertifikaYolu: trainerProfile.certificates,
      });
      // Uzmanlıkları array olarak set et
      setUzmanliklar(trainerProfile.specialties || []);
      // Çalışma günlerini set et
      setCalismaGunleri(trainerProfile.availability || []);
    }
  }, [trainerProfile]);

  /* ================== SAVE HANDLERs ================== */

  const handleUpdateProfile = async () => {
    try {
      // Validation
      if (!editForm.Ad.trim()) {
        Alert.alert("Hata", "Ad alanı boş olamaz");
        return;
      }
      if (!editForm.Soyad.trim()) {
        Alert.alert("Hata", "Soyad alanı boş olamaz");
        return;
      }

      // Email validasyonu
      if (editForm.Email && !validateEmail(editForm.Email)) {
        Alert.alert("Hata", "Lütfen geçerli bir e-posta adresi giriniz");
        return;
      }

      // Telefon validasyonu
      if (editForm.Telefon && !validatePhoneNumber(editForm.Telefon)) {
        Alert.alert("Hata", "Lütfen geçerli bir telefon numarası giriniz");
        return;
      }

      // FormData oluştur
      const formData = new FormData();
      formData.append("Ad", editForm.Ad);
      formData.append("Soyad", editForm.Soyad);
      formData.append("Email", editForm.Email);
      formData.append("Telefon", editForm.Telefon);
      formData.append("Cinsiyet", editForm.Cinsiyet);
      formData.append("DogumTarihi", new Date().toISOString());

      // Uzmanlıkları array olarak ekle
      uzmanliklar.forEach((uzmanlik, index) => {
        formData.append(`Uzmanlik[${index}]`, uzmanlik);
      });

      // Çalışma günlerini array olarak ekle
      calismaGunleri.forEach((gun, index) => {
        formData.append(`CalismaGunleri[${index}]`, gun);
      });

      // PDF sertifika varsa ekle
      if (selectedPdfUri) {
        const pdfFile = {
          uri: selectedPdfUri,
          name: selectedPdfName || "sertifika.pdf",
          type: "application/pdf",
        };
        formData.append("SertifikaYolu", pdfFile as any);
      }

      await updateTrainerProfile(formData);

      // UserProfileStore'ı da güncelle
      updateUserProfile({
        name: `${editForm.Ad} ${editForm.Soyad}`,
        email: editForm.Email,
        gender: editForm.Cinsiyet === "erkek" ? "Erkek" : "Kadın",
        birthDate: trainerProfile?.birthDate || "",
      });

      setIsEditModalVisible(false);
      setSelectedPdfUri(null);
      setSelectedPdfName("");
      Alert.alert("Başarılı", "Profil güncellendi!");
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Profil güncellenemedi");
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return dateStr;
  };

  /* ================== IMAGE PICKER ================== */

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
        await handleUploadProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Hata", "Resim seçiminde hata oluştu");
    }
  };

  const handleUploadProfileImage = async (imageUri: string) => {
    try {
      await uploadImage(imageUri);
      Alert.alert("Başarılı", "Profil resmi güncellendi!");
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Profil resmi yüklenemedi");
    }
  };

  /* ================== PDF PICKER ================== */

  const pickPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setSelectedPdfUri(file.uri);
        setSelectedPdfName(file.name);
        Alert.alert("Başarılı", `Sertifika seçildi: ${file.name}`);
      }
    } catch (error) {
      console.error("PDF seçim hatası:", error);
      Alert.alert("Hata", "PDF seçiminde hata oluştu");
    }
  };

  /* ================== UZMANLIK YÖNETİMİ ================== */

  const toggleUzmanlik = (uzmanlik: string) => {
    if (uzmanliklar.includes(uzmanlik)) {
      setUzmanliklar(uzmanliklar.filter((u) => u !== uzmanlik));
    } else {
      setUzmanliklar([...uzmanliklar, uzmanlik]);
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

      {loading && !trainerProfile ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-white">Yükleniyor...</Text>
        </View>
      ) : !trainerProfile ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-white">Profil bilgisi bulunamadı</Text>
        </View>
      ) : (
        <>
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {/* Profile Header */}
            <View className="items-center py-8 px-6">
              <View className="mb-4">
                <ProfileAvatar profile={trainerProfile} />
              </View>

              <Text className="text-white text-xl font-bold mb-1">
                {trainerProfile.name}
              </Text>
              <Text className="text-[#21BBD5] text-sm mb-1">
                Kişisel Antrenör
              </Text>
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

              {/* Çalışma Günleri */}
              <View className="flex-row items-start py-3">
                <Ionicons name="calendar" size={20} color="#21BBD5" />
                <View className="ml-4 flex-1">
                  <Text className="text-[#21BBD5] text-sm font-medium mb-2">
                    Çalışma Günleri
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {trainerProfile.availability &&
                    trainerProfile.availability.length > 0 ? (
                      trainerProfile.availability.map((day, index) => (
                        <View
                          key={index}
                          className="bg-[#21BBD5]/20 border border-[#21BBD5] rounded-lg px-3 py-1"
                        >
                          <Text className="text-[#21BBD5] text-xs">{day}</Text>
                        </View>
                      ))
                    ) : (
                      <Text className="text-gray-500 text-sm">
                        Çalışma günü girilmemiş
                      </Text>
                    )}
                  </View>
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
                    Sertifika Belgesi
                  </Text>
                  {trainerProfile.certificates ? (
                    <TouchableOpacity
                      className="flex-row items-center"
                      onPress={() => {
                        // PDF'i açma işlemi - gelecekte eklenebilir
                        Alert.alert("Sertifika", "Sertifika belgesi mevcut", [
                          { text: "Tamam" },
                        ]);
                      }}
                    >
                      <Ionicons
                        name="document-text"
                        size={16}
                        color="#21BBD5"
                      />
                      <Text className="text-white text-sm ml-2">
                        Sertifika Görüntüle
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <Text className="text-gray-500 text-sm">
                      Sertifika yüklenmemiş
                    </Text>
                  )}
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
            <View className="flex-1 bg-[#2A2C38] pt-12">
              {/* Modal Header */}
              <View className="flex-row items-center justify-between px-6 py-4 border-b border-[#3A4857]">
                <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
                  <Ionicons name="close" size={24} color="white" />
                </TouchableOpacity>
                <Text className="text-white text-lg font-semibold">
                  Profili Düzenle
                </Text>
                <TouchableOpacity onPress={handleUpdateProfile}>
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
                  <Text className="text-white text-sm font-medium mb-2">
                    Ad
                  </Text>
                  <TextInput
                    value={editForm.Ad}
                    onChangeText={(t) => setEditForm({ ...editForm, Ad: t })}
                    placeholder="Adınızı giriniz"
                    placeholderTextColor="#9CA3AF"
                    className="bg-[#3A4857] text-white p-4 rounded-xl"
                  />
                </View>

                <View className="mb-6">
                  <Text className="text-white text-sm font-medium mb-2">
                    Soyad
                  </Text>
                  <TextInput
                    value={editForm.Soyad}
                    onChangeText={(t) => setEditForm({ ...editForm, Soyad: t })}
                    placeholder="Soyadınızı giriniz"
                    placeholderTextColor="#9CA3AF"
                    className="bg-[#3A4857] text-white p-4 rounded-xl"
                  />
                </View>

                <View className="mb-6">
                  <Text className="text-white text-sm font-medium mb-2">
                    Email
                  </Text>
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
                    onChangeText={(t) =>
                      setEditForm({ ...editForm, Telefon: t })
                    }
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

                {/* Sertifika PDF Yükleme */}
                <View className="mb-6">
                  <Text className="text-white text-sm font-medium mb-2">
                    Sertifika Belgesi (PDF)
                  </Text>
                  <TouchableOpacity
                    onPress={pickPdf}
                    className="bg-[#3A4857] p-4 rounded-xl flex-row items-center justify-between"
                  >
                    <View className="flex-1">
                      <Text className="text-white text-sm">
                        {selectedPdfName || "PDF Seç"}
                      </Text>
                      {selectedPdfName && (
                        <Text className="text-gray-400 text-xs mt-1">
                          Dosya seçildi
                        </Text>
                      )}
                    </View>
                    <Ionicons
                      name="document-attach"
                      size={24}
                      color="#21BBD5"
                    />
                  </TouchableOpacity>
                  {editForm.SertifikaYolu && !selectedPdfName && (
                    <Text className="text-gray-400 text-xs mt-2">
                      Mevcut: {editForm.SertifikaYolu.split("/").pop()}
                    </Text>
                  )}
                </View>

                {/* Uzmanlıklar - Admin paneli gibi */}
                <View className="mb-6">
                  <View className="mb-4">
                    <Text className="text-white text-base font-semibold mb-1">
                      Uzmanlık Alanları
                    </Text>
                    <Text className="text-gray-400 text-xs">
                      Uzmanlıklarınızı seçin (Birden fazla seçilebilir)
                    </Text>
                  </View>

                  {/* Arama Alanı */}
                  <View className="mb-3 flex-row items-center bg-[#3A4857] rounded-lg px-3 py-2 border border-[#4A5A6E]">
                    <Ionicons name="search" size={18} color="#9CA3AF" />
                    <TextInput
                      placeholder="Uzmanlık ara..."
                      placeholderTextColor="#6B7280"
                      value={uzmanlikSearch}
                      onChangeText={setUzmanlikSearch}
                      className="flex-1 text-white ml-2"
                    />
                    {uzmanlikSearch.length > 0 && (
                      <TouchableOpacity onPress={() => setUzmanlikSearch("")}>
                        <Ionicons
                          name="close-circle"
                          size={18}
                          color="#9CA3AF"
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Uzmanlık Seçim Listesi - Scrollable Dropdown */}
                  <ScrollView
                    className="h-64 bg-[#3A4857] rounded-xl border border-[#4A5A6E]"
                    showsVerticalScrollIndicator={true}
                    scrollIndicatorInsets={{ right: 0 }}
                  >
                    <View className="p-2">
                      {availableSpecialties
                        .filter((spec) =>
                          spec
                            .toLowerCase()
                            .includes(uzmanlikSearch.toLowerCase()),
                        )
                        .map((spec) => {
                          const isSelected = uzmanliklar.includes(spec);
                          return (
                            <TouchableOpacity
                              key={spec}
                              className={`px-4 py-3 rounded-lg mb-2 border-2 transition-all flex-row items-center bg-[#2A2C38] ${
                                isSelected
                                  ? "border-[#21BBD5]"
                                  : "border-[#4A5A6E]"
                              }`}
                              onPress={() => toggleUzmanlik(spec)}
                              activeOpacity={0.7}
                            >
                              {isSelected && (
                                <Ionicons
                                  name="checkmark-circle"
                                  size={18}
                                  color="#21BBD5"
                                  className="mr-3"
                                />
                              )}
                              <Text
                                className={`text-sm font-medium flex-1 ${
                                  isSelected
                                    ? "text-[#21BBD5]"
                                    : "text-gray-300"
                                }`}
                              >
                                {spec}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      {availableSpecialties.filter((spec) =>
                        spec
                          .toLowerCase()
                          .includes(uzmanlikSearch.toLowerCase()),
                      ).length === 0 && (
                        <View className="p-4 items-center justify-center">
                          <Text className="text-gray-400 text-sm">
                            Sonuç bulunamadı
                          </Text>
                        </View>
                      )}
                    </View>
                  </ScrollView>

                  {/* Seçili Uzmanlıklar Özeti */}
                  {uzmanliklar.length > 0 && (
                    <View className="p-4 bg-gradient-to-b from-[#21BBD5]/15 to-[#21BBD5]/5 rounded-2xl border border-[#21BBD5]/40 mt-4">
                      <View className="flex-row items-center mb-2">
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color="#21BBD5"
                          className="mr-2"
                        />
                        <Text className="text-[#21BBD5] text-xs font-bold tracking-wider">
                          SEÇİLİ UZMANLIKLARI ({uzmanliklar.length})
                        </Text>
                      </View>
                      <Text className="text-white text-sm leading-5">
                        {uzmanliklar.join(" • ")}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Çalışma Günleri */}
                <View className="mb-6">
                  <Text className="text-white text-sm font-medium mb-2">
                    Çalışma Günleri
                  </Text>
                  <Text className="text-gray-400 text-xs mb-3">
                    Çalıştığınız günleri seçin
                  </Text>

                  <View className="flex-row flex-wrap gap-2">
                    {[
                      "Pazartesi",
                      "Salı",
                      "Çarşamba",
                      "Perşembe",
                      "Cuma",
                      "Cumartesi",
                      "Pazar",
                    ].map((gun) => (
                      <TouchableOpacity
                        key={gun}
                        className={`px-4 py-2 rounded-lg ${
                          calismaGunleri.includes(gun)
                            ? "bg-[#21BBD5]"
                            : "bg-[#3A4857] border border-gray-600"
                        }`}
                        onPress={() => {
                          if (calismaGunleri.includes(gun)) {
                            setCalismaGunleri(
                              calismaGunleri.filter((g) => g !== gun),
                            );
                          } else {
                            setCalismaGunleri([...calismaGunleri, gun]);
                          }
                        }}
                      >
                        <Text
                          className={`text-sm ${
                            calismaGunleri.includes(gun)
                              ? "text-white font-medium"
                              : "text-gray-400"
                          }`}
                        >
                          {gun}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Seçili Günler Özeti */}
                  {calismaGunleri.length > 0 && (
                    <View className="mt-4 p-3 bg-[#21BBD5]/10 rounded-xl border border-[#21BBD5]/30">
                      <Text className="text-[#21BBD5] text-xs font-medium mb-1">
                        Seçili Günler ({calismaGunleri.length})
                      </Text>
                      <Text className="text-white text-sm">
                        {calismaGunleri.join(", ")}
                      </Text>
                    </View>
                  )}
                </View>

                {/* NOT: Saatlik Ücret, Deneyim Yılı ve Aylık Üye Kapasitesi alanları kaldırıldı */}
              </ScrollView>
            </View>
          </Modal>
        </>
      )}

      <RoleBasedBottomNav role="trainer" activeTab="profile" />
    </View>
  );
}
