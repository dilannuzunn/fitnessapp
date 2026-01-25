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
import EmailInput from "@/components/EmailInput";
import BirthDateInput from "@/components/BirthDateInput";
import DateInput from "@/components/DateInput";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { trainerService, type Trainer } from "@/services/admin/antrenorService";
import { validateEmail, validatePhoneNumber } from "@/utils/validationHelper";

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
  const [selectedPdfUri, setSelectedPdfUri] = useState<string | null>(null);
  const [selectedPdfName, setSelectedPdfName] = useState<string>("");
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

  // monthlyPrivateLessonHours'u güncellerken capacity'yi de güncelle (backend bağlantısı için)
  const [capacity, setCapacity] = useState<number>(0);

  const handleMonthlyPrivateLessonHoursChange = (value: string) => {
    setMonthlyPrivateLessonHours(value);
    if (value) {
      setCapacity(parseInt(value) || 0);
    } else {
      setCapacity(0);
    }
  };

  // Uzmanlık alanı arama için state
  const [uzmanlikSearch, setUzmanlikSearch] = useState<string>("");

  const [availableSpecialties, setAvailableSpecialties] = useState<string[]>([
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
      // Existing sertifika varsa set et, yoksa null
      setSelectedPdfUri(trainer.certification || null);
      setSelectedPdfName(trainer.certification ? "sertifika.pdf" : "");
      setHourlyRate(trainer.hourlyRate || "");
      setBio(trainer.bio || "");
      setGender(trainer.gender || "");
      setOnLeave(trainer.onLeave || false);
      setLeaveStartDate(trainer.leaveStartDate || ""); // ✅ İzin başlangıç tarihi yükle
      setLeaveEndDate(trainer.leaveEndDate || ""); // ✅ İzin bitiş tarihi yükle
      setPhoto(trainer.photo || null);
      // monthlyPrivateLessonHours ve capacity aynı değeri temsil ediyor
      // Service'ten hata gelmişse, capacity'den al
      const hours =
        (trainer.monthlyPrivateLessonHours || trainer.capacity) ?? 0;
      setMonthlyPrivateLessonHours(hours.toString());
      setCapacity(typeof hours === "number" ? hours : 0);
      setAvailability(trainer.availability || []); // Müsaitlik günlerini set et
      setOffersPrivateLessons(trainer.offersPrivateLessons || false);
      setOffersGroupLessons(trainer.offersGroupLessons || false);
    } else {
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setBirthDate("");
      setSelectedSpecialties([]);
      setExperience("");
      setCertification("");
      setSelectedPdfUri(null);
      setSelectedPdfName("");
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
  }, [trainer, visible]);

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
      Alert.alert("Hata", "PDF seçilirken bir hata oluştu");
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

    // Email validasyonu
    if (!validateEmail(email.trim())) {
      Alert.alert("Hata", "Lütfen geçerli bir e-posta adresi giriniz");
      return;
    }

    // Telefon validasyonu
    if (phone.trim() && !validatePhoneNumber(phone.trim())) {
      Alert.alert("Hata", "Lütfen geçerli bir telefon numarası giriniz");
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

    let photoData = null;
    // TODO: Firebase billing enable olunca photo göndermeyi aktifleştir
    // Firebase billing disabled olduğu için geçici olarak fotoğraf göndermeyi devre dışı bıraktık
    // if (trainer && photo && photo.startsWith("file://")) {
    //   const filename = photo.split("/").pop() || "profile.jpg";
    //   const match = /\.(\w+)$/.exec(filename);
    //   const type = match ? `image/${match[1]}` : `image/jpeg`;
    //   photoData = { uri: photo, name: filename, type: type };
    // }
    let formattedDate = null;
    if (birthDate) {
      const parts = birthDate.split(".");
      if (parts.length === 3) {
        formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
      } else {
        formattedDate = birthDate;
      }
    }

    // ✅ İZİN TARİHLERİ DÖNÜŞÜMÜ - GG.AA.YYYY -> YYYY-MM-DD
    let formattedLeaveStartDate = null;
    let formattedLeaveEndDate = null;
    if (leaveStartDate) {
      const startParts = leaveStartDate.split(".");
      if (startParts.length === 3) {
        // ✅ YENİ: Başlangıç tarihi 00:00:00 saati ile
        formattedLeaveStartDate = `${startParts[2]}-${startParts[1]}-${startParts[0]}T00:00:00`;
      } else {
        formattedLeaveStartDate = leaveStartDate;
      }
    }
    if (leaveEndDate) {
      const endParts = leaveEndDate.split(".");
      if (endParts.length === 3) {
        // ✅ YENİ: Bitiş tarihi 23:59:00 saati ile
        formattedLeaveEndDate = `${endParts[2]}-${endParts[1]}-${endParts[0]}T23:59:00`;
      } else {
        formattedLeaveEndDate = leaveEndDate;
      }
    }

    const rawData = {
      id: trainer?.id, // ID varsa güncelleme, yoksa ekleme
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      gender: gender, // "Erkek" veya "Kadın" string
      birthDate: formattedDate,

      // Antrenör Bilgileri
      hourlyRate: hourlyRate,
      experience: experience,
      onLeave: onLeave, // boolean
      capacity: capacity,
      certification: certification,
      // Sertifika PDF dosyası - yeni seçilen dosya varsa gönder
      certificationFile:
        selectedPdfUri && selectedPdfUri.startsWith("file://")
          ? {
              uri: selectedPdfUri,
              name: selectedPdfUri.split("/").pop() || "sertifika.pdf",
              type: "application/pdf",
            }
          : null,
      monthlyPrivateLessonHours: monthlyPrivateLessonHours
        ? parseInt(monthlyPrivateLessonHours)
        : 0,

      // ✅ İZİN VERİLERİ - Backend'e gönder (ISO Format: YYYY-MM-DD)
      BaslangicTarihi: formattedLeaveStartDate,
      BitisTarihi: formattedLeaveEndDate,

      // Diziler
      specialties: selectedSpecialties, // string[]
      availability: availability, // string[]

      // Fotoğraf
      photo: photoData, // Obje veya null
      photoUrl: !photoData ? photo : null, // Eğer yeni yükleme yoksa eski URL
    };

    console.log("Modal'dan çıkan veri:", rawData);
    console.log("İZİN VERİLERİ:", {
      leaveStartDate,
      leaveEndDate,
      formattedLeaveStartDate,
      formattedLeaveEndDate,
      onLeave,
    });
    await onSave(rawData as any);
    onClose();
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
    leaveStartDate, // ✅ Dependency ekle
    leaveEndDate, // ✅ Dependency ekle
    photo,
    capacity,
    trainer,
    onSave,
    certification,
    monthlyPrivateLessonHours,
    selectedPdfUri,
    selectedPdfName,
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
        ],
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
                  <View className="flex-row items-center justify-between mb-4">
                    <Text className="text-white text-base font-medium">
                      İzin Tarihleri
                    </Text>
                    {(leaveStartDate || leaveEndDate) && (
                      <TouchableOpacity
                        onPress={() => {
                          setLeaveStartDate("");
                          setLeaveEndDate("");
                        }}
                        className="bg-red-600/50 px-3 py-1 rounded"
                      >
                        <Text className="text-red-300 text-xs font-medium">
                          Sil
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View className="gap-3">
                    <Text className="text-gray-300 text-xs">
                      Başlangıç: {leaveStartDate || "Seçilmedi"}
                    </Text>
                    <DateInput
                      value={leaveStartDate}
                      onChangeText={(date) => {
                        console.log("Başlangıç tarihi güncellendi:", date);
                        setLeaveStartDate(date);
                      }}
                      label="İzin Başlangıcı"
                      placeholder="GG.AA.YYYY"
                      maxDate={false}
                    />
                    <Text className="text-gray-300 text-xs">
                      Bitiş: {leaveEndDate || "Seçilmedi"}
                    </Text>
                    <DateInput
                      value={leaveEndDate}
                      onChangeText={(date) => {
                        console.log("Bitiş tarihi güncellendi:", date);
                        setLeaveEndDate(date);
                      }}
                      label="İzin Bitişi"
                      placeholder="GG.AA.YYYY"
                      maxDate={false}
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Uzmanlık Alanı */}
            <View className="mb-6">
              <View className="mb-4">
                <Text className="text-white text-base font-semibold mb-1">
                  Uzmanlık Alanları
                </Text>
                <Text className="text-gray-400 text-xs">
                  Antrenörün uzmanlıklarını seçin (Birden fazla seçilebilir)
                </Text>
              </View>

              {/* Arama Alanı */}
              <View className="mb-3 flex-row items-center bg-[#3A4857] rounded-lg px-3 py-2 border border-[#4A5A6E]">
                <Ionicons name="search" size={18} color="#9CA3AF" />
                <RNTextInput
                  placeholder="Uzmanlık ara..."
                  placeholderTextColor="#6B7280"
                  value={uzmanlikSearch}
                  onChangeText={setUzmanlikSearch}
                  className="flex-1 text-white ml-2"
                />
                {uzmanlikSearch.length > 0 && (
                  <TouchableOpacity onPress={() => setUzmanlikSearch("")}>
                    <Ionicons name="close-circle" size={18} color="#9CA3AF" />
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
                      spec.toLowerCase().includes(uzmanlikSearch.toLowerCase()),
                    )
                    .map((spec) => {
                      const isSelected = selectedSpecialties.includes(spec);
                      return (
                        <TouchableOpacity
                          key={spec}
                          className={`px-4 py-3 rounded-lg mb-2 border-2 transition-all flex-row items-center bg-[#2A2C38] ${
                            isSelected ? "border-[#21BBD5]" : "border-[#4A5A6E]"
                          }`}
                          onPress={() => toggleSpecialty(spec)}
                          activeOpacity={0.7}
                        >
                          {isSelected && (
                            <Ionicons
                              name="checkmark-circle"
                              size={18}
                              color="#21BBD5"
                              style={{ marginRight: 12 }}
                            />
                          )}
                          <Text
                            className={`text-sm font-medium flex-1 ${
                              isSelected ? "text-[#21BBD5]" : "text-gray-300"
                            }`}
                          >
                            {spec}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  {availableSpecialties.filter((spec) =>
                    spec.toLowerCase().includes(uzmanlikSearch.toLowerCase()),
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
              {selectedSpecialties.length > 0 && (
                <View className="p-4 bg-gradient-to-b from-[#21BBD5]/15 to-[#21BBD5]/5 rounded-2xl border border-[#21BBD5]/40 mt-4">
                  <View className="flex-row items-center mb-2">
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#21BBD5"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-[#21BBD5] text-xs font-bold tracking-wider">
                      SEÇİLİ UZMANLIKLAR ({selectedSpecialties.length})
                    </Text>
                  </View>
                  <Text className="text-white text-sm leading-5">
                    {selectedSpecialties.join(" • ")}
                  </Text>
                </View>
              )}
            </View>

            {/* Sertifika ve Ücret */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Profesyonel Bilgiler
              </Text>

              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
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
                  <Ionicons name="document-attach" size={24} color="#21BBD5" />
                </TouchableOpacity>
                {certification && !selectedPdfName && (
                  <Text className="text-gray-400 text-xs mt-2">
                    Mevcut: {certification.split("/").pop()}
                  </Text>
                )}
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

              {/* Aylık Özel Ders Saati */}
              <View className="mb-6">
                <Text className="text-white text-base font-medium mb-2">
                  Aylık Özel Ders Saati
                </Text>
                <View className="flex-row items-center bg-[#3A4857] rounded-xl p-4">
                  <Ionicons name="calendar-outline" size={20} color="#21BBD5" />
                  <RNTextInput
                    className="flex-1 text-white ml-3"
                    value={monthlyPrivateLessonHours}
                    onChangeText={handleMonthlyPrivateLessonHoursChange}
                    placeholder="8"
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                  <Text className="text-gray-400 text-sm">saat/ay</Text>
                </View>
                <Text className="text-gray-400 text-xs mt-2">
                  Antrenörün ayda vereceği özel ders saatini belirleyin
                </Text>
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
