import React, { useState, useEffect, useCallback } from "react";
import { Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput as RNTextInput,
} from "react-native";
import { Text } from "@/components/Text";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import EmailInput from "@/components/EmailInput";
import BirthDateInput from "@/components/BirthDateInput";
import { Ionicons } from "@expo/vector-icons";
import { validateEmail, validatePhoneNumber } from "@/utils/validationHelper";

interface Member {
  id?: number;
  name: string;
  phone: string;
  email?: string;
  package: string;
  birthDate?: string;
  gender?: string;
  emergencyContact?: string;
  notes?: string;
  fotograf?: string;
}

interface EditMemberModalProps {
  visible: boolean;
  member: Member | null;
  onClose: () => void;
  onSave: (memberData: any) => void; // any tipini kullanıyoruz çünkü backend formatını göndereceğiz
  onDelete?: (memberId: number) => void;
}

export default function EditMemberModal({
  visible,
  member,
  onClose,
  onSave,
  onDelete,
}: EditMemberModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedPackage, setSelectedPackage] = useState("");
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(
    null,
  );
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [notes, setNotes] = useState("");
  const [packages, setPackages] = useState<Array<{ id: number; name: string }>>(
    [],
  );
  const [photo, setPhoto] = useState<string | null>(null);

  // Debug: Photo state değişikliğini log'la
  useEffect(() => {
    console.log("[EditMemberModal] Photo state changed to:", photo);
  }, [photo]);
  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert(
          "İzin Gerekli",
          "Fotoğraf seçmek için galeri izni gereklidir",
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setPhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Fotoğraf seçme hatası:", error);
      Alert.alert("Hata", "Fotoğraf seçilirken bir hata oluştu");
    }
  };

  const genders = ["Erkek", "Kadın"];

  // Paketleri backend'ten yükle
  useEffect(() => {
    const loadPackages = async () => {
      try {
        const { memberService } = await import("@/services/admin/uyeService");
        const allPackages = await memberService.getAllPackages();
        const packageList = allPackages.map((pkg: any) => ({
          id: pkg.paket_id,
          name: pkg.paket_adi,
        }));
        setPackages(packageList);
      } catch (error) {
        console.error("Failed to load packages:", error);
        // Fallback paketler
        setPackages([
          { id: 3, name: "Aylık Üyelik" },
          { id: 4, name: "Yıllık Üyelik" },
        ]);
      }
    };
    loadPackages();
  }, []);

  useEffect(() => {
    if (member) {
      console.log("[EditMemberModal] Gelen member:", member);
      const nameParts = (member.name || "").split(" ");
      setFirstName(nameParts[0] || firstName);
      setLastName(nameParts.slice(1).join(" ") || lastName);
      setPhone(member.phone ?? phone);
      setEmail(member.email ?? email);
      setSelectedPackage(member.package ?? selectedPackage);
      setBirthDate(member.birthDate ?? birthDate);

      const incomingGender = member.gender;
      console.log("[EditMemberModal] Gelen Cinsiyet:", incomingGender);
      let matchedGender = "Erkek";
      if (incomingGender) {
        const lowerGender = incomingGender.toString().toLowerCase();
        if (
          lowerGender === "kadın" ||
          lowerGender === "kadin" ||
          lowerGender === "female" ||
          lowerGender === "1"
        ) {
          matchedGender = "Kadın";
        }
      } else if (
        (member as any).Cinsiyet === 1 ||
        (member as any).cinsiyet === 1
      ) {
        matchedGender = "Kadın";
      }
      console.log("[EditMemberModal] Eşleşen Cinsiyet:", matchedGender);
      setGender(matchedGender);

      setEmergencyContact(member.emergencyContact ?? emergencyContact);
      setNotes(member.notes ?? notes);

      // 🔴 FOTOĞRAFIN ÖNCELİĞİ: member.fotograf > member.Fotograf > null
      const incomingPhoto =
        (member as any).fotograf || (member as any).Fotograf || null;
      console.log("[EditMemberModal] Incoming photo:", incomingPhoto);

      // Fotoğraf varsa HEMEN set et (henüz photo loading state ına girmeden)
      if (incomingPhoto) {
        setPhoto(incomingPhoto);
      } else {
        setPhoto(null);
      }
    } else {
      // Yeni üye ekleme
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setSelectedPackage("");
      setSelectedPackageId(null);
      setBirthDate("");
      setGender("");
      setEmergencyContact("");
      setNotes("");
      setPhoto(null);
    }
  }, [member]);

  // Paket ID'sini packages load olunca ara (ayrı useEffect)
  useEffect(() => {
    if (member && packages.length > 0) {
      const foundPkg = packages.find((p) => p.name === member.package);
      setSelectedPackageId(foundPkg?.id ?? null);
    }
  }, [packages, member]);

  const handleSave = useCallback(() => {
    // Zorunlu alanlar kontrolü (notlar hariç hepsi dolu olmalı)
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !selectedPackage ||
      !birthDate.trim() ||
      !gender ||
      !emergencyContact.trim()
    ) {
      Alert.alert("BİLGİLERİ EKSİKSİZ DOLDURUNUZ");
      return;
    }

    // Email validasyonu
    if (!validateEmail(email.trim())) {
      Alert.alert("Hata", "Lütfen geçerli bir e-posta adresi giriniz");
      return;
    }

    // Telefon validasyonu
    if (!validatePhoneNumber(phone.trim())) {
      Alert.alert("Hata", "Lütfen geçerli bir telefon numarası giriniz");
      return;
    }

    // Doğum tarihini düzgün formata çevir
    let formattedBirthDate = null;
    if (birthDate) {
      try {
        const parts = birthDate.split(".");
        if (parts.length === 3) {
          const [day, month, year] = parts;
          const dateObj = new Date(
            Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)),
          );
          formattedBirthDate = dateObj.toISOString();
        }
      } catch (error) {
        console.error("Date parsing error:", error);
      }
    }
    // Fotoğraf objesini hazırla
    let photoData = null;
    // Photo seçilmişse ve file:// protokolüyle geliyorsa FormData'ya ekle
    if (photo && photo.startsWith("file://")) {
      const filename = photo.split("/").pop() || "profile.jpg";
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;
      photoData = { uri: photo, name: filename, type: type };
      console.log("[EditMemberModal] Photo data prepared:", {
        uri: photo,
        name: filename,
        type,
      });
    } else if (photo && photo.startsWith("http")) {
      // Backend'den gelen URL - değiştirilmemişse göndermeme
      console.log("[EditMemberModal] Photo is from backend URL, not sending");
    }
    const cinsiyetEnum = gender === "Kadın" ? 1 : 0;
    // 4. FormData YERİNE Düz Obje Gönderiyoruz (Service bunu işleyecek)
    const rawData = {
      id: member?.id,
      name: `${firstName.trim()} ${lastName.trim()}`, // İsimleri birleştirip gönderiyoruz, service ayıracak
      Ad: firstName.trim(), // Yedek olarak ayrı ayrı da gönderelim
      Soyad: lastName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      birthDate: formattedBirthDate,
      gender: gender, // "Erkek" veya "Kadın" string olarak gidiyor
      Cinsiyet: cinsiyetEnum,
      emergencyContact: emergencyContact.trim(),
      notes: notes.trim(),
      package: selectedPackage,
      selectedPackageId: selectedPackageId,
      fotograf: photoData, // Hazırladığımız dosya objesi
    };
    console.log("Modal'dan çıkan veri (Cinsiyet Kontrol):", rawData.Cinsiyet); // Log ile kontrol et
    console.log("Modal'dan çıkan veri:", rawData);
    onSave(rawData);
    onClose();
  }, [
    firstName,
    lastName,
    phone,
    email,
    selectedPackage,
    selectedPackageId,
    birthDate,
    gender,
    emergencyContact,
    notes,
    member,
    photo,
    onSave,
    onClose,
  ]);

  const handleDelete = useCallback(() => {
    if (member?.id && onDelete) {
      onDelete(member.id);
      onClose();
    }
  }, [member, onDelete, onClose]);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View className="flex-1 bg-[#2A2C38]">
        {/* Header */}
        <View className="flex-row items-center justify-between p-6 border-b border-gray-600">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold">
            {member ? "Üye Düzenle" : "Yeni Üye Ekle"}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6" showsVerticalScrollIndicator={false}>
          {/* Profil Fotoğrafı Alanı */}
          <View className="mb-8">
            <Text className="text-white text-lg font-bold mb-4">
              Profil Fotoğrafı
            </Text>
            <TouchableOpacity
              onPress={pickImage}
              className="bg-[#3A4857] rounded-2xl p-8 items-center justify-center border-2 border-dashed border-[#21BBD5]"
            >
              {photo ? (
                <View className="items-center">
                  <Image
                    source={{ uri: photo }}
                    style={{ width: 120, height: 120, borderRadius: 60 }}
                  />
                  <Text className="text-[#21BBD5] text-sm mt-4 font-medium">
                    Fotoğrafı Değiştir
                  </Text>
                </View>
              ) : (
                <View className="items-center">
                  <Ionicons name="camera-outline" size={48} color="#21BBD5" />
                  <Text className="text-white text-base font-semibold mt-3">
                    Fotoğraf Yükle
                  </Text>
                  <Text className="text-gray-400 text-xs mt-1 text-center">
                    Galeriden fotoğraf seçmek için dokunun
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Temel Bilgiler */}
          <View className="mb-6">
            <Text className="text-white text-lg font-bold mb-4">
              Temel Bilgiler
            </Text>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Ad *
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="Üye adı "
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Soyad *
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Üye soyadı"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <PhoneNumberInput
              value={phone}
              onChangeText={setPhone}
              label="Telefon *"
              showIcon={true}
            />

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Cinsiyet *
              </Text>
              <View className="flex-row bg-[#3A4857] rounded-xl p-1">
                {genders.map((g) => (
                  <TouchableOpacity
                    key={g}
                    className={`flex-1 py-3 rounded-lg ${
                      gender === g ? "bg-[#21BBD5]" : "bg-transparent"
                    }`}
                    onPress={() => setGender(g)}
                  >
                    <Text
                      className={`text-center font-medium ${
                        gender === g ? "text-white" : "text-gray-400"
                      }`}
                    >
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <EmailInput
              value={email}
              onChangeText={setEmail}
              label="E-mail *"
              placeholder="ornek@email.com"
              showIcon={true}
              showValidation={true}
            />

            <BirthDateInput
              value={birthDate}
              onChangeText={setBirthDate}
              label="Doğum Tarihi *"
              placeholder="GG.AA.YYYY"
            />
          </View>

          {/* Paket Seçimi */}
          <View className="mb-6">
            <Text className="text-white text-lg font-bold mb-4">
              Paket Bilgileri
            </Text>
            <View className="bg-[#3A4857] rounded-xl p-2">
              {packages.map((pkg) => (
                <TouchableOpacity
                  key={pkg.id}
                  className={`p-3 rounded-lg mb-1 ${
                    selectedPackage === pkg.name
                      ? "bg-[#21BBD5]"
                      : "bg-transparent"
                  }`}
                  onPress={() => {
                    setSelectedPackage(pkg.name);
                    setSelectedPackageId(pkg.id);
                  }}
                >
                  <Text
                    className={`text-center font-medium ${
                      selectedPackage === pkg.name
                        ? "text-white"
                        : "text-gray-400"
                    }`}
                  >
                    {pkg.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Acil Durum İletişim */}
          <PhoneNumberInput
            value={emergencyContact}
            onChangeText={setEmergencyContact}
            label="Acil Durum İletişim *"
            showIcon={true}
          />

          {/* Notlar */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Notlar (isteğe bağlı)
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={notes}
              onChangeText={setNotes}
              placeholder="Özel notlar..."
              multiline
              numberOfLines={3}
              placeholderTextColor="#9CA3AF"
              style={{ textAlignVertical: "top" }}
            />
          </View>

          {/* Delete Button - only show if editing existing member */}
          {member && onDelete && (
            <TouchableOpacity
              className="bg-red-500 rounded-xl py-4 mb-6"
              onPress={handleDelete}
            >
              <Text className="text-white text-center font-semibold">
                Üyeyi Sil
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
