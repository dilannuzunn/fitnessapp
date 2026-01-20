import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useAppointmentsStore } from "@/store/member/appointmentsStore";
import { Ionicons } from "@expo/vector-icons";
import { CustomDatePicker } from "@/components/CustomDatePicker";
import TimeInput from "@/components/TimeInput";

export default function RandevularimScreen() {
  const [activeTab, setActiveTab] = useState<"grup" | "ozel">("grup");
  const [selectedTrainer, setSelectedTrainer] = useState<string | null>(null);
  const [lessonStatus, setLessonStatus] = useState<
    "planlandı" | "onaylandı" | "geçmiş"
  >("planlandı");
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [selectedCancelledLesson, setSelectedCancelledLesson] =
    useState<any>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>("");
  const [rescheduleTimeStart, setRescheduleTimeStart] =
    useState<string>("09:00");
  const [rescheduleTimeEnd, setRescheduleTimeEnd] = useState<string>("10:00");
  const [mockPrivateLessonsState, setMockPrivateLessonsState] = useState<any[]>(
    [],
  );
  const { groupClasses, privateLessons, loading, error, loadAllAppointments } =
    useAppointmentsStore();

  // Tarih stringini parse et
  const parseDate = (dateStr: string): Date => {
    const months: { [key: string]: number } = {
      Ocak: 0,
      Şubat: 1,
      Mart: 2,
      Nisan: 3,
      Mayıs: 4,
      Haziran: 5,
      Temmuz: 6,
      Ağustos: 7,
      Eylül: 8,
      Ekim: 9,
      Kasım: 10,
      Aralık: 11,
    };
    const parts = dateStr.split(" ");
    const day = parseInt(parts[0]);
    const month = months[parts[1]];
    const year = parseInt(parts[2]);
    return new Date(year, month, day);
  };

  // Gün adını al
  const getDayName = (dateStr: string): string => {
    const date = parseDate(dateStr);
    const days = [
      "Pazar",
      "Pazartesi",
      "Salı",
      "Çarşamba",
      "Perşembe",
      "Cuma",
      "Cumartesi",
    ];
    return days[date.getDay()];
  };

  // Antrenörlerin çalışma saatleri
  const trainerWorkingHours: {
    [key: string]: { startHour: number; endHour: number; workDays: number[] };
  } = {
    "Ahmet Yılmaz": { startHour: 8, endHour: 20, workDays: [1, 6] }, // Pazartesi, Cumartesi
    "Ayşe Demir": { startHour: 9, endHour: 18, workDays: [1, 2, 3, 4, 5] }, // Pazartesi-Cuma
  };

  // Mock data for private lessons when no data exists
  const mockPrivateLessons = [
    // Geçmiş dersler
    {
      id: 101,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Tamamlandı",
      date: "15 Ocak 2026",
      time: "18:00 - 19:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-12",
    },
    {
      id: 102,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Tamamlandı",
      date: "17 Ocak 2026",
      time: "09:00 - 10:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-15",
    },
    {
      id: 103,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Tamamlandı",
      date: "18 Ocak 2026",
      time: "17:00 - 18:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-15",
    },
    // Ahmet Yılmaz - 8 saatlik gelecek dersler
    {
      id: 1,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Onaylandı",
      date: "20 Ocak 2026",
      time: "09:00 - 10:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    {
      id: 2,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Planlandı",
      date: "22 Ocak 2026",
      time: "18:00 - 19:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    {
      id: 3,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Onaylandı",
      date: "23 Ocak 2026",
      time: "10:00 - 11:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    {
      id: 4,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Planlandı",
      date: "25 Ocak 2026",
      time: "16:00 - 17:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    {
      id: 5,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Onaylandı",
      date: "27 Ocak 2026",
      time: "08:00 - 09:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    {
      id: 6,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Planlandı",
      date: "29 Ocak 2026",
      time: "17:00 - 18:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    {
      id: 7,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Onaylandı",
      date: "30 Ocak 2026",
      time: "11:00 - 12:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    {
      id: 8,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "Planlandı",
      date: "1 Şubat 2026",
      time: "19:00 - 20:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
    },
    // İptal edilmiş dersler
    {
      id: 200,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "İptal",
      date: "21 Ocak 2026",
      time: "16:00 - 17:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
      cancelReason: "Antrenör izinli",
    },
    {
      id: 201,
      trainer: "Ahmet Yılmaz",
      trainerSpecialty: "Fitness Koçu",
      goal: "Kilo kaybı ve kas tonlaması",
      status: "İptal",
      date: "26 Ocak 2026",
      time: "09:00 - 10:00",
      duration: "60 dakika",
      room: "Antrenman Salonu 1",
      bookingDate: "2026-01-18",
      cancelReason: "Hoca hastalandı",
    },
  ];

  // State'ten state'i güncelle
  useEffect(() => {
    setMockPrivateLessonsState(mockPrivateLessons);
  }, []);

  const mockGroupClasses = [
    {
      id: 1,
      groupClassName: "Hatha Yoga",
      trainer: "Mehmet Kaya",
      status: "Aktif",
      date: "21 Ocak 2026",
      time: "09:00 - 10:00",
      room: "Yoga Stüdyosu",
    },
    {
      id: 2,
      groupClassName: "HIIT Training",
      trainer: "Fatih Çelik",
      status: "Aktif",
      date: "21 Ocak 2026",
      time: "17:00 - 18:00",
      room: "Antrenman Salonu 2",
    },
  ];

  useEffect(() => {
    // Verileri yükle - app açıldığında bir kere çalıştır
    loadAllAppointments();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aktif":
      case "Onaylandı":
        return "#22C55E"; // green-500
      case "Planlandı":
        return "#F59E0B"; // amber-500
      case "Tamamlandı":
        return "#6B7280"; // gray-500
      case "İptal":
        return "#EF4444"; // red-500
      default:
        return "#6B7280";
    }
  };

  const getStatusBackground = (status: string) => {
    switch (status) {
      case "Aktif":
      case "Onaylandı":
        return "bg-green-500/20";
      case "Planlandı":
        return "bg-amber-500/20";
      case "Tamamlandı":
        return "bg-gray-500/20";
      case "İptal":
        return "bg-red-500/20";
      default:
        return "bg-gray-500/20";
    }
  };

  const filteredGroupClasses = useMemo(() => {
    const classesToFilter =
      groupClasses.length > 0 ? groupClasses : mockGroupClasses;
    return classesToFilter.filter((cls) => cls.status === "Aktif");
  }, [groupClasses]);

  const filteredPrivateLessons = useMemo(() => {
    const lessonsToFilter =
      privateLessons.length > 0 ? privateLessons : mockPrivateLessonsState;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let filtered = lessonsToFilter.filter((lesson) => {
      // Durum sekmesine göre filtrele
      if (lessonStatus === "geçmiş") {
        return lesson.status === "Tamamlandı";
      } else if (lessonStatus === "planlandı") {
        return lesson.status === "Planlandı";
      } else if (lessonStatus === "onaylandı") {
        return lesson.status === "Onaylandı";
      }
      return false;
    });

    // Seçilen antrenöre göre filtrele
    if (selectedTrainer && selectedTrainer !== "all") {
      filtered = filtered.filter(
        (lesson) => lesson.trainer === selectedTrainer,
      );
    }

    return filtered;
  }, [mockPrivateLessonsState, selectedTrainer, lessonStatus]);

  const cancelledLessons = useMemo(() => {
    const lessonsToFilter =
      privateLessons.length > 0 ? privateLessons : mockPrivateLessonsState;
    let filtered = lessonsToFilter.filter(
      (lesson) => lesson.status === "İptal",
    );

    // Seçilen antrenöre göre filtrele
    if (selectedTrainer && selectedTrainer !== "all") {
      filtered = filtered.filter(
        (lesson) => lesson.trainer === selectedTrainer,
      );
    }

    return filtered;
  }, [mockPrivateLessonsState, selectedTrainer]);

  // Özel derslerdeki antrenörleri listele
  const uniqueTrainers = useMemo(() => {
    const lessonsToFilter =
      privateLessons.length > 0 ? privateLessons : mockPrivateLessonsState;
    const trainers = lessonsToFilter
      .filter(
        (lesson) =>
          lesson.status === "Planlandı" ||
          lesson.status === "Onaylandı" ||
          lesson.status === "İptal",
      )
      .map((lesson) => lesson.trainer);
    return Array.from(new Set(trainers));
  }, [mockPrivateLessonsState]);

  // Dersleri tarihe göre gruplandır
  const groupedLessonsByDate = useMemo(() => {
    const grouped = new Map<string, (typeof filteredPrivateLessons)[0][]>();

    filteredPrivateLessons.forEach((lesson) => {
      const dateStr = lesson.date;
      if (!grouped.has(dateStr)) {
        grouped.set(dateStr, []);
      }
      grouped.get(dateStr)!.push(lesson);
    });

    return Array.from(grouped.entries()).sort((a, b) => {
      const dateA = parseDate(a[0]);
      const dateB = parseDate(b[0]);
      return dateA.getTime() - dateB.getTime();
    });
  }, [filteredPrivateLessons]);

  const handleRescheduleLesson = (lesson: any) => {
    setSelectedCancelledLesson(lesson);
    const today = new Date().toISOString().split("T")[0];
    setRescheduleDate(today);
    setRescheduleTimeStart("09:00");
    setRescheduleTimeEnd("10:00");
    setRescheduleModalVisible(true);
  };

  const handleConfirmReschedule = () => {
    if (!rescheduleDate || !rescheduleTimeStart || !rescheduleTimeEnd) {
      Alert.alert("Hata", "Lütfen tarih ve saat seçiniz");
      return;
    }

    // Tarih stringini parse et ve Turkish format'a çevir
    const dateObj = new Date(rescheduleDate);
    const months = [
      "Ocak",
      "Şubat",
      "Mart",
      "Nisan",
      "Mayıs",
      "Haziran",
      "Temmuz",
      "Ağustos",
      "Eylül",
      "Ekim",
      "Kasım",
      "Aralık",
    ];
    const dateStr = `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
    const timeStr = `${rescheduleTimeStart} - ${rescheduleTimeEnd}`;

    // Yeni telafi dersi oluştur
    const newLesson = {
      ...selectedCancelledLesson,
      id: Date.now(),
      status: "Onaylandı",
      date: dateStr,
      time: timeStr,
      isReschedule: true,
    };

    // Listeye ekle
    setMockPrivateLessonsState([...mockPrivateLessonsState, newLesson]);

    Alert.alert(
      "Başarılı",
      `Telafi dersiniz ${dateStr} ${timeStr} olarak planlandı.`,
      [
        {
          text: "Tamam",
          onPress: () => {
            setRescheduleModalVisible(false);
            setSelectedCancelledLesson(null);
            setRescheduleDate("");
            setRescheduleTimeStart("09:00");
            setRescheduleTimeEnd("10:00");
          },
        },
      ],
    );
  };

  const handleDateChange = (dateStr: string) => {
    if (dateStr) {
      const selectedDate = new Date(dateStr);
      const trainerName = selectedCancelledLesson?.trainer;
      const hours = trainerWorkingHours[trainerName];
      const dayOfWeek = selectedDate.getDay();

      // Pazar gününe göre ayarla (0 = Pazar, 1 = Pazartesi, vb.)
      if (hours && !hours.workDays.includes(dayOfWeek)) {
        const dayNames = [
          "Pazar",
          "Pazartesi",
          "Salı",
          "Çarşamba",
          "Perşembe",
          "Cuma",
          "Cumartesi",
        ];
        Alert.alert(
          "Uyarı",
          `${trainerName} ${dayNames[dayOfWeek]} günleri çalışmamaktadır.`,
        );
        return;
      }

      // Seçilen tarih bugünden önce mi?
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        Alert.alert("Uyarı", "Geçmiş tarih seçemezsiniz.");
        return;
      }

      setRescheduleDate(dateStr);
    }
  };

  const handleTimeStartChange = (timeStr: string) => {
    if (timeStr) {
      const [hours, minutes] = timeStr.split(":").map(Number);
      const trainerName = selectedCancelledLesson?.trainer;
      const trainerHours = trainerWorkingHours[trainerName];

      if (trainerHours && hours < trainerHours.startHour) {
        Alert.alert(
          "Uyarı",
          `${trainerName} ${trainerHours.startHour}:00'den başlayarak çalışmaktadır.`,
        );
        return;
      }

      if (trainerHours && hours >= trainerHours.endHour) {
        Alert.alert(
          "Uyarı",
          `${trainerName} ${trainerHours.endHour}:00'den önce bitmiş olmalıdır.`,
        );
        return;
      }

      setRescheduleTimeStart(timeStr);

      // Bitiş saatini otomatik olarak +1 saat olarak ayarla
      const endHour = ((hours + 1) % 24).toString().padStart(2, "0");
      setRescheduleTimeEnd(`${endHour}:${minutes.toString().padStart(2, "0")}`);
    }
  };

  const handleTimeEndChange = (timeStr: string) => {
    if (timeStr) {
      const [hours] = timeStr.split(":").map(Number);
      const trainerName = selectedCancelledLesson?.trainer;
      const trainerHours = trainerWorkingHours[trainerName];

      if (trainerHours && hours > trainerHours.endHour) {
        Alert.alert(
          "Uyarı",
          `${trainerName} ${trainerHours.endHour}:00'den önce bitmiş olmalıdır.`,
        );
        return;
      }

      // Bitiş saati başlama saatinden sonra mı?
      const [startHour, startMinute] = rescheduleTimeStart
        .split(":")
        .map(Number);
      const [endHour, endMinute] = timeStr.split(":").map(Number);

      const startTotalMinutes = startHour * 60 + startMinute;
      const endTotalMinutes = endHour * 60 + endMinute;

      if (endTotalMinutes <= startTotalMinutes) {
        Alert.alert("Uyarı", "Bitiş saati başlama saatinden sonra olmalıdır.");
        return;
      }

      setRescheduleTimeEnd(timeStr);
    }
  };

  // Her segment için sayı hesaplama
  const getSegmentCount = (tab: "grup" | "ozel") => {
    if (tab === "grup") {
      return filteredGroupClasses.length;
    } else {
      return filteredPrivateLessons.length;
    }
  };

  const renderGroupClass = (groupClass: (typeof groupClasses)[0]) => (
    <View key={groupClass.id} className="bg-[#3A4857] rounded-2xl p-6 mb-4">
      {/* Header */}
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1 pr-4">
          <Text className="text-white text-xl font-bold mb-2">
            {groupClass.groupClassName}
          </Text>
          <View className="flex-row items-center mb-2">
            <Ionicons name="person-outline" size={16} color="#21BBD5" />
            <Text className="text-gray-300 text-sm ml-2">
              Eğitmen: {groupClass.trainer}
            </Text>
          </View>
        </View>
        <View
          className={`${getStatusBackground(
            groupClass.status,
          )} px-3 py-1 rounded-full`}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: getStatusColor(groupClass.status) }}
          >
            {groupClass.status}
          </Text>
        </View>
      </View>

      {/* Details */}
      <View className="gap-3">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{groupClass.date}</Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{groupClass.time}</Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="location-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{groupClass.room}</Text>
        </View>
      </View>
    </View>
  );

  const renderPrivateLesson = (lesson: (typeof privateLessons)[0]) => (
    <View key={lesson.id} className="bg-[#3A4857] rounded-2xl p-6 mb-4">
      {/* Header */}
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1 pr-4">
          <Text className="text-white text-xl font-bold mb-1">
            {lesson.trainer}
          </Text>
          {lesson.trainerSpecialty && (
            <Text className="text-cyan-400 text-sm font-medium mb-3">
              {lesson.trainerSpecialty}
            </Text>
          )}
          {lesson.goal && (
            <View className="flex-row items-center mb-2">
              <Ionicons name="flag-outline" size={16} color="#21BBD5" />
              <Text className="text-gray-300 text-sm ml-2">
                Hedef: {lesson.goal}
              </Text>
            </View>
          )}
        </View>
        <View
          className={`${getStatusBackground(
            lesson.status,
          )} px-3 py-1 rounded-full`}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: getStatusColor(lesson.status) }}
          >
            {lesson.status}
          </Text>
        </View>
      </View>

      {/* Details */}
      <View className="gap-3">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{lesson.date}</Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">
            {lesson.time} {lesson.duration && `(${lesson.duration})`}
          </Text>
        </View>

        <View className="flex-row items-center">
          <Ionicons name="location-outline" size={16} color="#21BBD5" />
          <Text className="text-gray-400 text-sm ml-3">{lesson.room}</Text>
        </View>
      </View>

      {/* Booking Date */}
      {lesson.bookingDate && (
        <View className="bg-[#21BBD5]/10 rounded-lg p-3 mt-4">
          <Text className="text-[#21BBD5] text-xs">
            Rezervasyon:{" "}
            {new Date(lesson.bookingDate).toLocaleDateString("tr-TR")}
          </Text>
        </View>
      )}

      {/* Durum Göstergesi */}
      {lesson.status === "Planlandı" && (
        <View className="bg-amber-500/10 rounded-lg p-3 mt-3 border border-amber-500/30">
          <Text className="text-amber-400 text-xs">
            ⏳ Antrenörün onayını bekliyorsunuz
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Randevularım"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Tab Bar */}
      <View className="px-6 pt-6 pb-4">
        <View className="flex-row bg-[#3A4857] rounded-xl p-1">
          <TouchableOpacity
            className={`flex-1 py-3 rounded-lg ${
              activeTab === "grup" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
            onPress={() => setActiveTab("grup")}
          >
            <Text
              className={`text-center text-sm font-medium ${
                activeTab === "grup" ? "text-white" : "text-gray-400"
              }`}
            >
              Grup Derslerim
            </Text>
            <Text
              className={`text-center text-xs mt-1 ${
                activeTab === "grup" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {getSegmentCount("grup")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 py-3 rounded-lg ${
              activeTab === "ozel" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
            onPress={() => setActiveTab("ozel")}
          >
            <Text
              className={`text-center text-sm font-medium ${
                activeTab === "ozel" ? "text-white" : "text-gray-400"
              }`}
            >
              Özel Derslerim
            </Text>
            <Text
              className={`text-center text-xs mt-1 ${
                activeTab === "ozel" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {getSegmentCount("ozel")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {loading ? (
          <View className="flex-1 items-center justify-center mt-20">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Randevular yükleniyor...</Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center mt-20">
            <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
            <Text className="text-red-400 text-lg mt-6 mb-3 text-center">
              Bir hata oluştu
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8">
              {error}
            </Text>
          </View>
        ) : activeTab === "grup" ? (
          <View>
            {filteredGroupClasses.length > 0 ? (
              <View>
                <Text className="text-gray-400 text-sm mb-4">
                  Aktif grup derslerin ({filteredGroupClasses.length})
                </Text>
                {filteredGroupClasses.map(renderGroupClass)}
              </View>
            ) : (
              <View className="flex-1 items-center justify-center mt-20">
                <Ionicons name="people-outline" size={64} color="#6B7280" />
                <Text className="text-gray-400 text-lg mt-6 mb-3 text-center">
                  Aktif grup dersiniz bulunmuyor
                </Text>
                <Text className="text-gray-500 text-sm text-center px-8 leading-6">
                  Grup derslerine katılmak için{"\n"}ders programını
                  inceleyebilirsiniz
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View>
            {/* Antrenör Seçim Filtesi */}
            {uniqueTrainers.length > 0 && (
              <View className="mb-6">
                <Text className="text-gray-400 text-sm mb-3">
                  Antrenöre Göre Filtrele
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="mb-2"
                >
                  {/* Tüm Antrenörler */}
                  <TouchableOpacity
                    onPress={() => setSelectedTrainer(null)}
                    className={`mr-2 px-4 py-2 rounded-full border ${
                      selectedTrainer === null
                        ? "bg-[#21BBD5] border-[#21BBD5]"
                        : "bg-transparent border-gray-500"
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        selectedTrainer === null
                          ? "text-white"
                          : "text-gray-400"
                      }`}
                    >
                      Tüm Antrenörler
                    </Text>
                  </TouchableOpacity>

                  {/* Antrenör Listesi */}
                  {uniqueTrainers.map((trainer) => (
                    <TouchableOpacity
                      key={trainer}
                      onPress={() => setSelectedTrainer(trainer)}
                      className={`mr-2 px-4 py-2 rounded-full border flex-row items-center ${
                        selectedTrainer === trainer
                          ? "bg-[#21BBD5] border-[#21BBD5]"
                          : "bg-transparent border-gray-500"
                      }`}
                    >
                      <Ionicons
                        name="person"
                        size={14}
                        color={
                          selectedTrainer === trainer ? "#2A2C38" : "#9CA3AF"
                        }
                        style={{ marginRight: 4 }}
                      />
                      <Text
                        className={`text-sm font-medium ${
                          selectedTrainer === trainer
                            ? "text-white"
                            : "text-gray-400"
                        }`}
                      >
                        {trainer.split(" ")[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Durum Sekmesi */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-3">Durum</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <TouchableOpacity
                  className={`mr-2 px-4 py-2 rounded-full border ${
                    lessonStatus === "geçmiş"
                      ? "bg-[#21BBD5] border-[#21BBD5]"
                      : "bg-transparent border-gray-500"
                  }`}
                  onPress={() => setLessonStatus("geçmiş")}
                >
                  <Text
                    className={`text-sm font-medium ${
                      lessonStatus === "geçmiş" ? "text-white" : "text-gray-400"
                    }`}
                  >
                    Geçmiş
                  </Text>
                  <Text
                    className={`text-xs text-center mt-1 ${
                      lessonStatus === "geçmiş"
                        ? "text-blue-100"
                        : "text-gray-500"
                    }`}
                  >
                    {
                      privateLessons.filter((l) => l.status === "Tamamlandı")
                        .length
                    }
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className={`mr-2 px-4 py-2 rounded-full border ${
                    lessonStatus === "planlandı"
                      ? "bg-[#21BBD5] border-[#21BBD5]"
                      : "bg-transparent border-gray-500"
                  }`}
                  onPress={() => setLessonStatus("planlandı")}
                >
                  <Text
                    className={`text-sm font-medium ${
                      lessonStatus === "planlandı"
                        ? "text-white"
                        : "text-gray-400"
                    }`}
                  >
                    Planlandı
                  </Text>
                  <Text
                    className={`text-xs text-center mt-1 ${
                      lessonStatus === "planlandı"
                        ? "text-blue-100"
                        : "text-gray-500"
                    }`}
                  >
                    {
                      privateLessons.filter((l) => l.status === "Planlandı")
                        .length
                    }
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className={`mr-2 px-4 py-2 rounded-full border ${
                    lessonStatus === "onaylandı"
                      ? "bg-[#21BBD5] border-[#21BBD5]"
                      : "bg-transparent border-gray-500"
                  }`}
                  onPress={() => setLessonStatus("onaylandı")}
                >
                  <Text
                    className={`text-sm font-medium ${
                      lessonStatus === "onaylandı"
                        ? "text-white"
                        : "text-gray-400"
                    }`}
                  >
                    Onaylandı
                  </Text>
                  <Text
                    className={`text-xs text-center mt-1 ${
                      lessonStatus === "onaylandı"
                        ? "text-blue-100"
                        : "text-gray-500"
                    }`}
                  >
                    {
                      privateLessons.filter((l) => l.status === "Onaylandı")
                        .length
                    }
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>

            {/* İptal Edilmiş Dersler */}
            {cancelledLessons.length > 0 && (
              <View className="mb-6">
                <Text className="text-red-400 text-sm mb-3 font-semibold">
                  ⚠️ İptal Edilmiş Dersler
                </Text>
                {cancelledLessons.map((lesson) => (
                  <View
                    key={lesson.id}
                    className="bg-red-900/20 border border-red-500/50 rounded-xl p-4 mb-3"
                  >
                    <View className="flex-row items-start justify-between mb-2">
                      <View className="flex-1">
                        <Text className="text-red-400 font-semibold text-sm">
                          {getDayName(lesson.date)}, {lesson.date} -{" "}
                          {lesson.time}
                        </Text>
                        <Text className="text-red-300 text-xs mt-1">
                          {lesson.trainer} • {lesson.room}
                        </Text>
                        <Text className="text-red-200 text-xs mt-2">
                          Sebep: {lesson.cancelReason}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRescheduleLesson(lesson)}
                      className="bg-red-500 rounded-lg px-3 py-2 mt-2"
                    >
                      <Text className="text-white text-sm font-semibold text-center">
                        Telafi Gün ve Saati Seç
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Özel Dersler Listesi */}
            {filteredPrivateLessons.length > 0 ? (
              <View>
                <Text className="text-gray-400 text-sm mb-4">
                  Özel dersleriniz ({filteredPrivateLessons.length})
                </Text>

                {/* Haftalık Program Özeti */}
                <View className="mb-6">
                  {groupedLessonsByDate.map(
                    ([dateStr, lessonsOnDate], index) => (
                      <View key={`${dateStr}-${index}`} className="mb-4">
                        {/* Tarih ve Gün Başlığı */}
                        <View className="flex-row items-center mb-3">
                          <Ionicons
                            name="calendar-outline"
                            size={18}
                            color="#21BBD5"
                          />
                          <Text className="text-[#21BBD5] font-semibold ml-2">
                            {getDayName(dateStr)}, {dateStr}
                          </Text>
                        </View>

                        {/* O güne ait dersler */}
                        <View className="bg-[#3A4857] rounded-xl overflow-hidden border border-gray-700">
                          {lessonsOnDate.map((lesson, lessonIndex) => (
                            <View
                              key={`${lesson.id}-${lessonIndex}`}
                              className={`px-4 py-3 flex-row items-center justify-between ${
                                lessonIndex !== lessonsOnDate.length - 1
                                  ? "border-b border-gray-700"
                                  : ""
                              }`}
                            >
                              {/* Saat Aralığı - Tasarımı Geliştirilmiş */}
                              <View className="flex-row items-center flex-1">
                                {/* Saat Kutusu */}
                                <View className="bg-gradient-to-r from-[#21BBD5] to-[#0891B2] rounded-2xl px-4 py-3 mr-4 min-w-[70px] items-center">
                                  <Text className="text-white font-bold text-base">
                                    {lesson.time.split(" ")[0]}
                                  </Text>
                                  <View className="flex-row items-center mt-1">
                                    <Ionicons
                                      name="arrow-forward"
                                      size={12}
                                      color="white"
                                    />
                                    <Text className="text-white text-xs font-semibold ml-1">
                                      {lesson.time.split(" ")[2]}
                                    </Text>
                                  </View>
                                </View>

                                {/* Antrenör ve Salon Bilgisi */}
                                <View className="flex-1">
                                  <Text className="text-white font-semibold text-sm">
                                    {lesson.trainer}
                                  </Text>
                                  <View className="flex-row items-center mt-1">
                                    <Ionicons
                                      name="location"
                                      size={12}
                                      color="#9CA3AF"
                                    />
                                    <Text className="text-gray-400 text-xs ml-1">
                                      {lesson.room}
                                    </Text>
                                  </View>
                                </View>
                              </View>

                              {/* Durum Badge */}
                              <View
                                className={`${getStatusBackground(
                                  lesson.status,
                                )} px-2 py-1 rounded-full`}
                              >
                                <Text
                                  className="text-xs font-bold"
                                  style={{
                                    color: getStatusColor(lesson.status),
                                  }}
                                >
                                  {lesson.status === "Planlandı" ? "⏳" : "✓"}
                                </Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>
                    ),
                  )}
                </View>
              </View>
            ) : (
              <View className="flex-1 items-center justify-center mt-20">
                <Ionicons name="person-outline" size={64} color="#6B7280" />
                <Text className="text-gray-400 text-lg mt-6 mb-3 text-center">
                  {selectedTrainer && selectedTrainer !== "all"
                    ? "Bu antrenörden ders bulunmuyor"
                    : "Özel dersiniz bulunmuyor"}
                </Text>
                <Text className="text-gray-500 text-sm text-center px-8 leading-6">
                  Antrenörler sayfasından özel ders{"\n"}talebinde
                  bulunabilirsiniz
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Info Card */}
        <View className="bg-[#21BBD5]/10 border border-[#21BBD5]/30 rounded-xl p-6 mt-4">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={24} color="#21BBD5" />
            <View className="ml-4 flex-1">
              <Text className="text-[#21BBD5] font-semibold mb-2">
                Önemli Bilgi
              </Text>
              <Text className="text-gray-300 text-sm leading-6">
                {activeTab === "grup"
                  ? "Grup derslerinden çıkmak için resepsiyonla iletişime geçiniz. Ders saatinden 2 saat önce iptal edebilirsiniz."
                  : 'Özel ders iptal işlemleri için antrenörünüzle veya resepsiyonla iletişime geçiniz. 24 saat önceden haber verilmelidir. \n \n Özel ders rezervasyonu yapmak için yan menüden "ANTRENÖRLER" sayfasını ziyaret edebilirsiniz.'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Telafi Dersi Modal */}
      <Modal
        visible={rescheduleModalVisible}
        animationType="slide"
        presentationStyle="formSheet"
      >
        <View className="flex-1 bg-[#2A2C38]">
          {/* Header */}
          <View className="flex-row items-center justify-between p-6 border-b border-gray-600">
            <TouchableOpacity onPress={() => setRescheduleModalVisible(false)}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-lg font-bold">
              Telafi Dersi Planla
            </Text>
            <TouchableOpacity onPress={handleConfirmReschedule}>
              <Text className="text-[#21BBD5] text-lg font-bold">Onayla</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 p-6"
            showsVerticalScrollIndicator={false}
          >
            {selectedCancelledLesson && (
              <>
                {/* İptal Edilen Ders Bilgisi */}
                <View className="bg-red-900/30 border border-red-500/50 rounded-2xl p-4 mb-6">
                  <Text className="text-red-300 text-sm mb-2">
                    İptal Edilen Ders
                  </Text>
                  <Text className="text-white text-lg font-semibold">
                    {selectedCancelledLesson.trainer}
                  </Text>
                  <Text className="text-gray-300 text-sm mt-2">
                    {getDayName(selectedCancelledLesson.date)},{" "}
                    {selectedCancelledLesson.date} -{" "}
                    {selectedCancelledLesson.time}
                  </Text>
                  <Text className="text-red-300 text-xs mt-2">
                    Sebep: {selectedCancelledLesson.cancelReason}
                  </Text>
                </View>

                {/* Antrenörün Çalışma Saatleri */}
                {trainerWorkingHours[selectedCancelledLesson.trainer] && (
                  <View className="bg-blue-900/30 border border-blue-500/50 rounded-xl p-4 mb-6">
                    <View className="flex-row items-center mb-2">
                      <Ionicons name="time" size={18} color="#60A5FA" />
                      <Text className="text-blue-300 text-sm font-semibold ml-2">
                        Çalışma Saatleri
                      </Text>
                    </View>
                    <Text className="text-blue-200 text-sm">
                      {
                        trainerWorkingHours[selectedCancelledLesson.trainer]
                          .startHour
                      }
                      :00 -{" "}
                      {
                        trainerWorkingHours[selectedCancelledLesson.trainer]
                          .endHour
                      }
                      :00
                    </Text>
                    <Text className="text-blue-200 text-xs mt-2">
                      Pazartesi -{" "}
                      {
                        [
                          "Pazar",
                          "Pazartesi",
                          "Salı",
                          "Çarşamba",
                          "Perşembe",
                          "Cuma",
                          "Cumartesi",
                        ][
                          Math.max(
                            ...trainerWorkingHours[
                              selectedCancelledLesson.trainer
                            ].workDays,
                          )
                        ]
                      }{" "}
                      günleri
                    </Text>
                  </View>
                )}

                {/* Telafi Tarihi Seç */}
                <View className="mb-6">
                  <CustomDatePicker
                    label="Telafi Tarihi"
                    value={rescheduleDate}
                    onChange={handleDateChange}
                    placeholder="Tarih seçin"
                    trainerWorkingHours={
                      trainerWorkingHours[selectedCancelledLesson?.trainer]
                    }
                  />
                </View>

                {/* Telafi Saati Seç */}
                <View className="mb-6">
                  <TimeInput
                    label="Başlama Saati"
                    value={rescheduleTimeStart}
                    onChangeText={handleTimeStartChange}
                    placeholder="09:00"
                  />
                </View>

                <View className="mb-6">
                  <TimeInput
                    label="Bitiş Saati"
                    value={rescheduleTimeEnd}
                    onChangeText={handleTimeEndChange}
                    placeholder="10:00"
                  />
                </View>

                {/* Bilgi */}
                <View className="bg-blue-900/30 border border-blue-500/50 rounded-xl p-4 mb-20">
                  <View className="flex-row items-start">
                    <Ionicons
                      name="information-circle"
                      size={20}
                      color="#60A5FA"
                    />
                    <Text className="text-blue-200 text-sm ml-2 flex-1">
                      Telafi dersiniz seçilen gün ve saatte planlanacak.
                      Antrenörünüz tarafından onaylandığında resmi olarak
                      sabitlenecektir.
                    </Text>
                  </View>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>

      <RoleBasedBottomNav role="member" activeTab="appointments" />
    </View>
  );
}
