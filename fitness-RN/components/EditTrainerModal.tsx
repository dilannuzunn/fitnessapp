import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput as RNTextInput,
  Image,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import BirthDateInput from "@/components/BirthDateInput";
import DateInput from "@/components/DateInput";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { trainerService, type Trainer } from "@/services/admin/antrenorService";

interface EditTrainerModalProps {
  visible: boolean;
  trainer: Trainer | null;
  onClose: () => void;
  onSave: (data: { id?: number; formData: FormData }) => Promise<void>;
  onDelete?: (trainerId: number) => void;
}

export default function EditTrainerModal({
  visible,
  trainer,
  onClose,
  onSave,
  onDelete,
}: EditTrainerModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [certification, setCertification] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [availability, setAvailability] = useState<string[]>([]);
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState<"Erkek" | "Kadın" | "">("");
  const [onLeave, setOnLeave] = useState(false);
  const [leaveStartDate, setLeaveStartDate] = useState("");
  const [leaveEndDate, setLeaveEndDate] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [offersPrivateLessons, setOffersPrivateLessons] = useState(false);
  const [offersGroupLessons, setOffersGroupLessons] = useState(false);
  const [monthlyPrivateLessonHours, setMonthlyPrivateLessonHours] =
    useState("");
  const [capacity, setCapacity] = useState<number>(0);

  const [availableSpecialties, setAvailableSpecialties] = useState<string[]>([
    "Kilo Verme",
    "Kas Yapımı",
    "Kardio",
    "Yoga",
    "Pilates",
    "Fonksiyonel Antrenman",
    "Crossfit",
    "Beslenme Koçluğu",
  ]);

  const days = [
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
    "Pazar",
  ];

  useEffect(() => {
    if (trainer) {
      console.log("EditTrainerModal - trainer:", trainer);
      const nameParts = (trainer.name || "").split(" ");
      setFirstName(nameParts[0] || "");
      setLastName(nameParts.slice(1).join(" ") || "");
      setPhone(trainer.phone || "");
      setEmail(trainer.email || "");
      setBirthDate(trainer.birthDate || "");
      setSelectedSpecialties(trainer.specialties || []);
      setExperience(trainer.experience || "");
      setCertification(trainer.certification || "");
      setHourlyRate(trainer.hourlyRate || "");
      setBio(trainer.bio || "");
      setGender(trainer.gender || "");
      setOnLeave(trainer.onLeave || false);
      setLeaveStartDate("");
      setLeaveEndDate("");
      setPhoto(trainer.photo || null);
      setCapacity(typeof trainer.capacity === "number" ? trainer.capacity : 0);
      setAvailability(trainer.availability || []); // Müsaitlik günlerini set et
      setOffersPrivateLessons(false);
      setOffersGroupLessons(false);
      setMonthlyPrivateLessonHours("");
    } else {
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setBirthDate("");
      setSelectedSpecialties([]);
      setExperience("");
      setCertification("");
      setHourlyRate("");
      setAvailability([]);
      setBio("");
      setGender("");
      setOnLeave(false);
      setLeaveStartDate("");
      setLeaveEndDate("");
      setPhoto(null);
      setOffersPrivateLessons(false);
      setOffersGroupLessons(false);
      setMonthlyPrivateLessonHours("");
      setCapacity(0);
    }
  }, [trainer]);

  const toggleAvailability = (day: string) => {
    setAvailability((prev) => {
      if (prev.includes(day)) {
        return prev.filter((d) => d !== day);
      } else {
        return [...prev, day];
      }
    });
  };

  const toggleSpecialty = (specialty: string) => {
    setSelectedSpecialties((prev) => {
      if (prev.includes(specialty)) {
        return prev.filter((s) => s !== specialty);
      } else {
        return [...prev, specialty];
      }
    });
  };

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert(
          "İzin Gerekli",
          "Fotoğraf seçmek için galeri izni gereklidir"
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

  const handleSave = useCallback(async () => {
    // Validation
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Hata", "Ad ve soyad zorunludur");
      return;
    }

    if (!email.trim()) {
      Alert.alert("Hata", "Email adresi zorunludur");
      return;
    }

    if (selectedSpecialties.length === 0) {
      Alert.alert("Hata", "En az bir uzmanlık seçmelisiniz");
      return;
    }

    if (availability.length === 0) {
      Alert.alert("Hata", "En az bir çalışma günü seçmelisiniz");
      return;
    }

    const formData = new FormData();

    // Temel bilgiler
    formData.append("Ad", firstName.trim());
    formData.append("Soyad", lastName.trim());
    formData.append("Email", email.trim());
    formData.append("Telefon", phone.trim());
    formData.append("Cinsiyet", gender === "Erkek" ? "0" : "1");

    // Doğum tarihini ISO formatına çevir (DD.MM.YYYY -> YYYY-MM-DD)
    if (birthDate) {
      const parts = birthDate.split(".");
      if (parts.length === 3) {
        const formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
        formData.append("DogumTarihi", formattedDate);
      }
    }

    if (trainer?.id) {
      // GÜNCELLEME - AdminAntrenorProfilUpdateDto formatı (flat structure)
      if (hourlyRate) {
        formData.append("SaatlikUcret", hourlyRate.toString());
      }
      if (experience) {
        formData.append("DeneyimYili", experience.toString());
      }

      // İzin Durumu (0 = izinli, 1 = calisiyor)
      formData.append("İzinDurumu", onLeave ? "0" : "1");

      // Uzmanlıklar
      selectedSpecialties.forEach((spec, index) => {
        formData.append(`Uzmanlik[${index}]`, spec);
      });

      // Çalışma Günleri (Admin için)
      availability.forEach((day, index) => {
        formData.append(`CalismaGunleri[${index}].Gun`, day);
        formData.append(`CalismaGunleri[${index}].Dolu`, "false");
      });

      // FOTOĞRAF - Sadece yeni fotoğraf seçildiyse
      if (photo && photo.startsWith("file://")) {
        const filename = photo.split("/").pop() || "profile.jpg";
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("FotografYolu", {
          uri: photo,
          name: filename,
          type: type,
        } as any);
      }
    } else {
      // YENİ EKLEME - AntrenorCreateDto formatı (nested structure)
      formData.append("AntrenorBilgi.SaatlikUcret", hourlyRate || "0");
      formData.append("AntrenorBilgi.DeneyimYili", experience || "0");
      formData.append("AntrenorBilgi.İzinDurumu", onLeave ? "0" : "1");
      formData.append("AntrenorBilgi.SalonId", "1");
      formData.append(
        "AntrenorBilgi.AylikUyeKapasitesi",
        capacity.toString() || "0"
      );

      // Uzmanlıklar
      selectedSpecialties.forEach((spec, index) => {
        formData.append(`AntrenorBilgi.Uzmanliklar[${index}]`, spec);
      });

      // Çalışma Günleri (nested structure için)
      availability.forEach((day, index) => {
        formData.append(`CalismaGunleri[${index}].Gun`, day);
        formData.append(`CalismaGunleri[${index}].Dolu`, "false");
      });

      // FOTOĞRAF
      if (photo && photo.startsWith("file://")) {
        const filename = photo.split("/").pop() || "profile.jpg";
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("Fotograf", {
          uri: photo,
          name: filename,
          type: type,
        } as any);
      }
    }

    // Debug: FormData içeriğini logla
    console.log("FormData içeriği:");
    console.log("- Availability:", availability);
    console.log("- Trainer ID:", trainer?.id);

    // onSave'e doğru formatta gönder
    try {
      await onSave({
        id: trainer?.id, // undefined ise ekleme, dolu ise güncelleme
        formData: formData,
      });
    } catch (error) {
      console.error("Error saving trainer:", error);
    }
  }, [
    firstName,
    lastName,
    phone,
    email,
    birthDate,
    selectedSpecialties,
    experience,
    hourlyRate,
    availability,
    gender,
    onLeave,
    photo,
    capacity,
    trainer,
    onSave,
  ]);

  const handleDelete = useCallback(() => {
    if (trainer?.id && onDelete) {
      Alert.alert(
        "Antrenörü Sil",
        "Bu antrenörü silmek istediğinizden emin misiniz?",
        [
          { text: "İptal", style: "cancel" },
          {
            text: "Sil",
            style: "destructive",
            onPress: () => onDelete(trainer.id),
          },
        ]
      );
    }
  }, [trainer, onDelete]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View className="flex-1 bg-black bg-opacity-50 pt-16">
        <View className="flex-1 bg-[#2A2C38] rounded-t-3xl">
          {/* Header */}
          <View className="flex-row items-center justify-between p-6 border-b border-gray-600">
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-lg font-bold">
              {trainer ? "Antrenör Düzenle" : "Yeni Antrenör Ekle"}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 p-6"
            showsVerticalScrollIndicator={false}
          >
            {/* Fotoğraf */}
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

            {/* Kişisel Bilgiler */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Kişisel Bilgiler
              </Text>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Ad
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="Antrenör adı"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Soyad
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Antrenör soyadı"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <PhoneNumberInput
                value={phone}
                onChangeText={setPhone}
                label="Telefon"
                showIcon={true}
              />

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Deneyim (Yıl)
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={experience}
                  onChangeText={setExperience}
                  placeholder="5"
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Email
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  style={trainer?.id ? { opacity: 0.6 } : undefined}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ornek@email.com"
                  keyboardType="email-address"
                  placeholderTextColor="#9CA3AF"
                  editable={!trainer?.id}
                />
                {trainer?.id && (
                  <Text className="text-gray-400 text-xs mt-1">
                    Email adresi düzenlenemez
                  </Text>
                )}
              </View>

              <BirthDateInput
                value={birthDate}
                onChangeText={setBirthDate}
                label="Doğum Tarihi"
                placeholder="GG.AA.YYYY"
              />

              {/* Cinsiyet */}
              <View className="mb-6 mt-6">
                <Text className="text-white text-base font-medium mb-3">
                  Cinsiyet
                </Text>
                <View className="flex-row gap-3">
                  {(["Erkek", "Kadın"] as const).map((g) => (
                    <TouchableOpacity
                      key={g}
                      className={`flex-1 py-3 rounded-lg border-2 ${
                        gender === g
                          ? "bg-[#21BBD5] border-[#21BBD5]"
                          : "bg-[#3A4857] border-[#3A4857]"
                      }`}
                      onPress={() => setGender(g)}
                    >
                      <View className="flex-row items-center justify-center gap-2">
                        <Ionicons
                          name={g === "Erkek" ? "male" : "female"}
                          size={18}
                          color={gender === g ? "white" : "#9CA3AF"}
                        />
                        <Text
                          className={`font-semibold ${
                            gender === g ? "text-white" : "text-gray-400"
                          }`}
                        >
                          {g}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* İzin Durumu */}
              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-3">
                  İzin Durumu
                </Text>
                <TouchableOpacity
                  className={`p-4 rounded-lg border-2 flex-row items-center ${
                    onLeave
                      ? "bg-red-600/20 border-orange-600"
                      : "bg-[#3A4857] border-[#3A4857]"
                  }`}
                  onPress={() => setOnLeave(!onLeave)}
                >
                  <View
                    className={`w-6 h-6 rounded border-2 mr-3 items-center justify-center ${
                      onLeave
                        ? "bg-red-600 border-orange-600"
                        : "border-gray-400"
                    }`}
                  >
                    {onLeave && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                  <Text
                    className={`font-semibold ${
                      onLeave ? "text-orange-400" : "text-gray-400"
                    }`}
                  >
                    {onLeave ? "İzinli" : "Aktif"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* İzin Tarihleri - Only show when onLeave is true */}
              {onLeave && (
                <View className="mb-6 p-4 bg-gray-600 rounded-lg border border-orange-600/30">
                  <Text className="text-white text-base font-medium mb-4">
                    İzin Tarihleri
                  </Text>
                  <View className="gap-3">
                    <DateInput
                      value={leaveStartDate}
                      onChangeText={setLeaveStartDate}
                      label="İzin Başlangıcı"
                      placeholder="GG.AA.YYYY"
                      maxDate={false}
                    />
                    <DateInput
                      value={leaveEndDate}
                      onChangeText={setLeaveEndDate}
                      label="İzin Bitişi"
                      placeholder="GG.AA.YYYY"
                      maxDate={false}
                    />
                  </View>
                </View>
              )}

              {/* Ders Türleri */}
              <View className="mb-6 mt-6">
                <Text className="text-white text-base font-medium mb-3">
                  Ders Türleri
                </Text>
                <View className="gap-3">
                  <TouchableOpacity
                    className={`p-4 rounded-lg border-2 flex-row items-center ${
                      offersPrivateLessons
                        ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                        : "bg-[#3A4857] border-[#3A4857]"
                    }`}
                    onPress={() =>
                      setOffersPrivateLessons(!offersPrivateLessons)
                    }
                  >
                    <View
                      className={`w-6 h-6 rounded border-2 mr-3 items-center justify-center ${
                        offersPrivateLessons
                          ? "bg-[#21BBD5] border-[#21BBD5]"
                          : "border-gray-400"
                      }`}
                    >
                      {offersPrivateLessons && (
                        <Ionicons name="checkmark" size={16} color="white" />
                      )}
                    </View>
                    <Text
                      className={`font-semibold ${
                        offersPrivateLessons
                          ? "text-[#21BBD5]"
                          : "text-gray-400"
                      }`}
                    >
                      Özel Ders Verir
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className={`p-4 rounded-lg border-2 flex-row items-center ${
                      offersGroupLessons
                        ? "bg-[#21BBD5]/20 border-[#21BBD5]"
                        : "bg-[#3A4857] border-[#3A4857]"
                    }`}
                    onPress={() => setOffersGroupLessons(!offersGroupLessons)}
                  >
                    <View
                      className={`w-6 h-6 rounded border-2 mr-3 items-center justify-center ${
                        offersGroupLessons
                          ? "bg-[#21BBD5] border-[#21BBD5]"
                          : "border-gray-400"
                      }`}
                    >
                      {offersGroupLessons && (
                        <Ionicons name="checkmark" size={16} color="white" />
                      )}
                    </View>
                    <Text
                      className={`font-semibold ${
                        offersGroupLessons ? "text-[#21BBD5]" : "text-gray-400"
                      }`}
                    >
                      Grup Ders Verir
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Aylık Özel Ders Saati - Only show if offers private lessons */}
              {offersPrivateLessons && (
                <View className="mb-6 p-4 bg-[#21BBD5]/10 rounded-lg border border-[#21BBD5]/30">
                  <Text className="text-white text-base font-medium mb-2">
                    Aylık Özel Ders Saati
                  </Text>
                  <RNTextInput
                    className="bg-[#3A4857] text-white p-4 rounded-xl"
                    value={monthlyPrivateLessonHours}
                    onChangeText={setMonthlyPrivateLessonHours}
                    placeholder="8"
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                  <Text className="text-gray-400 text-xs mt-2">
                    Antrenörün ayda kaç saatlik özel ders vereceğini belirtin
                  </Text>
                </View>
              )}
            </View>

            {/* Uzmanlık Alanı */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Uzmanlık Alanı
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {availableSpecialties.map((spec) => (
                    <TouchableOpacity
                      key={spec}
                      className={`px-4 py-2 rounded-full ${
                        selectedSpecialties.includes(spec)
                          ? "bg-[#21BBD5]"
                          : "bg-[#3A4857]"
                      }`}
                      onPress={() => toggleSpecialty(spec)}
                    >
                      <Text
                        className={`text-sm ${
                          selectedSpecialties.includes(spec)
                            ? "text-white font-medium"
                            : "text-gray-400"
                        }`}
                      >
                        {spec}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Sertifika ve Ücret */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Profesyonel Bilgiler
              </Text>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Sertifikalar
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={certification}
                  onChangeText={setCertification}
                  placeholder="Sertifika bilgileri"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Saatlik Ücret (₺)
                </Text>
                <RNTextInput
                  className="bg-[#3A4857] text-white p-4 rounded-xl"
                  value={hourlyRate}
                  onChangeText={setHourlyRate}
                  placeholder="250"
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* Çalışma Günleri */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Müsaitlik
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {days.map((day) => (
                  <TouchableOpacity
                    key={day}
                    className={`px-3 py-2 rounded-lg ${
                      availability.includes(day)
                        ? "bg-[#21BBD5]"
                        : "bg-[#3A4857]"
                    }`}
                    onPress={() => toggleAvailability(day)}
                  >
                    <Text
                      className={`text-sm ${
                        availability.includes(day)
                          ? "text-white font-medium"
                          : "text-gray-400"
                      }`}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            {/* Delete Button - only show if editing existing trainer */}
            {trainer && onDelete && (
              <TouchableOpacity
                className="bg-red-500 rounded-xl py-4 mb-6"
                onPress={handleDelete}
              >
                <Text className="text-white text-center font-semibold">
                  Antrenörü Sil
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
