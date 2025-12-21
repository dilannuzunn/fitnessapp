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
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";

/* ================== SABİTLER ================== */
const API_BASE_URL = "http://10.0.2.2:5196";

export default function HocaProfilScreen() {
  /* ================== STATE TANIMLARI (FONKSİYON İÇİNDE OLMALI) ================== */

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
    | "SaatlikUcret"
    | "DeneyimYili"
    | "AylikUyeKapasitesi"
    | "SertifikaYolu"
    | "Uzmanliklar";

  // Edit Form State
  const [editForm, setEditForm] = useState<Record<EditFormKeys, string>>({
    Ad: "",
    Soyad: "",
    Email: "",
    Telefon: "",
    Cinsiyet: "erkek",
    SaatlikUcret: "",
    DeneyimYili: "",
    AylikUyeKapasitesi: "",
    SertifikaYolu: "",
    Uzmanliklar: "",
  });

  /* ================== BACKEND BAĞLANTISI ================== */

  useEffect(() => {
    fetchTrainerProfile();
  }, []);

  const fetchTrainerProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/admin/Antrenor/17`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) throw new Error("Profil alınamadı");
      const data = await response.json();
      mapBackendData(data);
    } catch (error) {
      Alert.alert("Hata", "Antrenör bilgileri yüklenemedi");
    }
  };

  const mapBackendData = (data: any) => {
    setTrainerProfile({
      name: `${data.Ad} ${data.Soyad}`,
      email: data.Email,
      phone: data.Telefon,
      gender: data.Cinsiyet === "erkek" ? "Erkek" : "Kadın",
      birthDate: formatBackendDate(data.DogumTarihi),
      experience: `${data.AntrenorBilgi?.DeneyimYili || 0} yıl`,
      experienceYears: data.AntrenorBilgi?.DeneyimYili?.toString() || "0",
      hourlyRate: data.AntrenorBilgi?.SaatlikUcret?.toString() || "0",
      activeMembers: data.AntrenorBilgi?.AylikUyeKapasitesi?.toString() || "0",
      profileImage: data.AntrenorBilgi?.Fotograf || null,
      specialties: data.AntrenorBilgi?.Uzmanliklar || [],
      certificates: data.AntrenorBilgi?.SertifikaYolu || "",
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
        SaatlikUcret: trainerProfile.hourlyRate,
        DeneyimYili: trainerProfile.experienceYears,
        AylikUyeKapasitesi: trainerProfile.activeMembers,
        SertifikaYolu: trainerProfile.certificates,
        Uzmanliklar: trainerProfile.specialties.join(", "),
      });
    }
  }, [trainerProfile]);

  const updateTrainerProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const body = {
        Ad: editForm.Ad,
        Soyad: editForm.Soyad,
        Email: editForm.Email,
        Telefon: editForm.Telefon,
        Cinsiyet: editForm.Cinsiyet,
        Rol: "antrenor",
        DogumTarihi: new Date().toISOString(),
        AntrenorBilgi: {
          SaatlikUcret: Number(editForm.SaatlikUcret),
          Fotograf: trainerProfile.profileImage,
          İzinDurumu: "izinli",
          SalonId: 1,
          DeneyimYili: Number(editForm.DeneyimYili),
          SertifikaYolu: editForm.SertifikaYolu,
          AylikUyeKapasitesi: Number(editForm.AylikUyeKapasitesi),
          Uzmanliklar: editForm.Uzmanliklar.split(",").map((x) => x.trim()),
        },
      };

      const response = await fetch(`${API_BASE_URL}/api/admin/Antrenor/17`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error();
      Alert.alert("Başarılı", "Profil güncellendi");
      setIsEditModalVisible(false);
      fetchTrainerProfile();
    } catch {
      Alert.alert("Hata", "Profil güncellenemedi");
    }
  };

  /* ================== UI BİLEŞENLERİ ================== */
  const getGenderImage = (gender: string) =>
    gender?.toLowerCase().includes("kadın")
      ? require("@/assets/images/woman.png")
      : require("@/assets/images/man.png");

  const ProfileAvatar = ({ profile }: any) => (
    <View className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#21BBD5] mb-2">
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

  const ProfileField = ({ icon, label, value }: any) => (
    <View className="flex-row items-center py-3 border-b border-gray-700">
      <View className="bg-[#21BBD520] p-2 rounded-full">
        <Ionicons name={icon} size={20} color="#21BBD5" />
      </View>
      <View className="ml-4 flex-1">
        <Text className="text-gray-400 text-xs font-medium">{label}</Text>
        <Text className="text-white text-base font-semibold">
          {value || "-"}
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Profil" showBackButton showMenuButton={false} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* === ÜST BÖLÜM (RESİM, İSİM ve BUTON) === */}
        <View className="items-center py-8 px-6 bg-[#232530] rounded-b-3xl mb-6 shadow-lg">
          <ProfileAvatar profile={trainerProfile} />
          <Text className="text-white text-2xl font-bold mt-2">
            {trainerProfile.name}
          </Text>
          <Text className="text-[#21BBD5] text-sm mb-5">Kişisel Antrenör</Text>

          {/* BUTON BURADA - EN GÖRÜNÜR YERDE */}
          <TouchableOpacity
            onPress={() => setIsEditModalVisible(true)}
            className="flex-row items-center bg-[#21BBD5] px-8 py-3 rounded-full shadow-md active:opacity-80"
          >
            <Ionicons
              name="create-outline"
              size={20}
              color="white"
              style={{ marginRight: 8 }}
            />
            <Text className="text-white font-bold text-base">
              Profili Düzenle
            </Text>
          </TouchableOpacity>
        </View>

        {/* === İSTATİSTİKLER === */}
        <View className="flex-row px-4 mb-8 justify-around">
          <View className="items-center bg-[#323440] p-3 rounded-xl w-[30%]">
            <Text className="text-[#21BBD5] text-xl font-bold">
              ₺{trainerProfile.hourlyRate}
            </Text>
            <Text className="text-gray-400 text-xs">Saatlik</Text>
          </View>
          <View className="items-center bg-[#323440] p-3 rounded-xl w-[30%]">
            <Text className="text-[#21BBD5] text-xl font-bold">
              {trainerProfile.activeMembers}
            </Text>
            <Text className="text-gray-400 text-xs">Aktif Üye</Text>
          </View>
          <View className="items-center bg-[#323440] p-3 rounded-xl w-[30%]">
            <Text className="text-[#21BBD5] text-xl font-bold">
              {trainerProfile.experienceYears}
            </Text>
            <Text className="text-gray-400 text-xs">Yıl Deneyim</Text>
          </View>
        </View>

        {/* === PROFİL BİLGİLERİ === */}
        <View className="px-6 space-y-2">
          <ProfileField
            icon="mail-outline"
            label="E-posta"
            value={trainerProfile.email}
          />
          <ProfileField
            icon="call-outline"
            label="Telefon"
            value={trainerProfile.phone}
          />
          <ProfileField
            icon="calendar-outline"
            label="Doğum Tarihi"
            value={trainerProfile.birthDate}
          />
          <ProfileField
            icon="ribbon-outline"
            label="Sertifikalar"
            value={trainerProfile.certificates}
          />

          {/* Uzmanlık Alanları */}
          <View className="flex-row items-start py-4">
            <View className="bg-[#21BBD520] p-2 rounded-full">
              <Ionicons name="fitness-outline" size={20} color="#21BBD5" />
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-gray-400 text-xs font-medium mb-2">
                Uzmanlık Alanları
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {trainerProfile.specialties.length > 0 ? (
                  trainerProfile.specialties.map((item, index) => (
                    <View
                      key={index}
                      className="bg-[#21BBD526] border border-[#21BBD54D] rounded-lg px-3 py-1"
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
          <View className="flex-row items-center justify-between px-6 pt-12 pb-4 bg-[#232530]">
            <Text className="text-white text-xl font-bold">
              Profili Düzenle
            </Text>
            <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
              <Ionicons name="close" size={28} color="white" />
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1 px-6 pt-6">
            {(
              [
                ["Ad", "Ad"],
                ["Soyad", "Soyad"],
                ["Email", "Email"],
                ["Telefon", "Telefon"],
                ["Saatlik Ücret", "SaatlikUcret"],
                ["Deneyim (Yıl)", "DeneyimYili"],
                ["Aylık Üye Kapasitesi", "AylikUyeKapasitesi"],
                ["Sertifikalar", "SertifikaYolu"],
                ["Uzmanlıklar (virgülle ayırın)", "Uzmanliklar"],
              ] as [string, EditFormKeys][]
            ).map(([label, key]) => (
              <View key={key} className="mb-4">
                <Text className="text-gray-400 text-xs mb-1 ml-1">{label}</Text>
                <TextInput
                  value={editForm[key]}
                  onChangeText={(t) => setEditForm({ ...editForm, [key]: t })}
                  className="bg-[#323440] text-white rounded-xl p-4 border border-gray-700 focus:border-[#21BBD5]"
                  placeholderTextColor="#666"
                />
              </View>
            ))}

            <TouchableOpacity
              onPress={updateTrainerProfile}
              className="bg-[#21BBD5] py-4 rounded-xl mt-4 mb-10 shadow-lg"
            >
              <Text className="text-white text-center font-bold text-lg">
                Değişiklikleri Kaydet
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      <RoleBasedBottomNav role="trainer" activeTab="profile" />
    </View>
  );
}
