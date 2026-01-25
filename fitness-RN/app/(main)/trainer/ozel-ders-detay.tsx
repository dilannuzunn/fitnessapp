import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { useTrainerPrivateLessonStore } from "@/store/trainer/trainerPrivateLessonStore";
import { useTelafiDersStore } from "@/store/trainer/telafiDersStore";
import type { TrainerPrivateLesson } from "@/services/trainer/trainerPrivateLessonService";

export default function OzelDersDetayScreen() {
  const { studentName, randevuIds, slotsJson, status } = useLocalSearchParams<{
    studentName: string;
    randevuIds: string;
    slotsJson: string;
    status: string;
  }>();

  const { approveLesson, rejectLesson } = useTrainerPrivateLessonStore();
  const { loadTelafiPaneli } = useTelafiDersStore();
  const [isProcessing, setIsProcessing] = useState<number | null>(null);
  const [slotStatuses, setSlotStatuses] = useState<
    Record<number, "scheduled" | "completed" | "cancelled">
  >({});

  // Parse slots JSON
  const slots = slotsJson ? JSON.parse(slotsJson) : [];

  // Initialize slot statuses from status prop
  useEffect(() => {
    const randevuIdArray = randevuIds ? randevuIds.split(",").map(Number) : [];
    const initialStatuses: Record<
      number,
      "scheduled" | "completed" | "cancelled"
    > = {};
    randevuIdArray.forEach((id) => {
      initialStatuses[id] = (status as any) || "scheduled";
    });
    setSlotStatuses(initialStatuses);
  }, [randevuIds, status]);

  const handleApproveSlot = async (randevuId: number) => {
    // Zaten işlem yapılıyorsa ignore et
    if (isProcessing === randevuId) return;

    const slot = slots.find((s: any) => s.randevuId === randevuId);
    Alert.alert(
      "Dersi Onayla",
      `${studentName} ile ${slot?.date} tarihli dersi onaylıyor musunuz?`,
      [
        {
          text: "İptal",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Onayla",
          onPress: async () => {
            try {
              setIsProcessing(randevuId);
              await approveLesson(randevuId);
              setSlotStatuses((prev) => ({
                ...prev,
                [randevuId]: "completed",
              }));
              Alert.alert("Başarılı", "Ders onaylandı!", [
                {
                  text: "Tamam",
                  onPress: () => router.back(),
                },
              ]);
            } catch (error: any) {
              Alert.alert(
                "Hata",
                error.message || "Ders onaylanırken hata oluştu!",
              );
              setSlotStatuses((prev) => ({
                ...prev,
                [randevuId]: "scheduled",
              }));
            } finally {
              setIsProcessing(null);
            }
          },
          style: "default",
        },
      ],
    );
  };

  const handleRejectSlot = async (randevuId: number) => {
    // Zaten işlem yapılıyorsa ignore et
    if (isProcessing === randevuId) return;

    const slot = slots.find((s: any) => s.randevuId === randevuId);
    Alert.alert(
      "Dersi Reddet",
      `${studentName} ile ${slot?.date} tarihli dersi reddediyor musunuz?`,
      [
        {
          text: "İptal",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Reddet",
          onPress: async () => {
            try {
              setIsProcessing(randevuId);
              await rejectLesson(randevuId);
              setSlotStatuses((prev) => ({
                ...prev,
                [randevuId]: "cancelled",
              }));

              // ⭐ Telafi dersleri listesini refresh et
              // İptal edilen ders, telafi dersi olarak bekleyenlere düşmelidir
              await loadTelafiPaneli();

              Alert.alert(
                "Başarılı",
                "Ders reddedildi. Üye yeni tarih/saat talebinde bulunabilir.",
                [
                  {
                    text: "Tamam",
                    onPress: () => router.back(),
                  },
                ],
              );
            } catch (error: any) {
              Alert.alert(
                "Hata",
                error.message || "Ders reddedilirken hata oluştu!",
              );
              setSlotStatuses((prev) => ({
                ...prev,
                [randevuId]: "scheduled",
              }));
            } finally {
              setIsProcessing(null);
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Ders Detayı"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Öğrenci Bilgisi */}
        <View className="mx-6 mt-6 mb-6">
          <View className="bg-[#3A4857] rounded-2xl p-6 items-center">
            <View className="w-20 h-20 rounded-full bg-gradient-to-br from-[#21BBD5] to-[#1BA8BC] items-center justify-center mb-4">
              <Ionicons name="person" size={40} color="white" />
            </View>
            <Text className="text-2xl font-bold text-white text-center mb-1">
              {studentName}
            </Text>
            <Text className="text-gray-400 text-sm">
              {slots.length} Ders Talebine Bekleniyor
            </Text>
          </View>
        </View>

        {/* Saat Dilimleri */}
        <View className="mx-6 mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Talep Edilen Gün ve Saatler
          </Text>

          {slots.map((slot: any, index: number) => {
            const slotStatus = slotStatuses[slot.randevuId] || "scheduled";
            return (
              <View
                key={index}
                className="bg-[#3A4857] rounded-2xl p-5 mb-3 border border-[#4A5568]"
              >
                {/* Main Row: Slot Info Left, Badge and Buttons Right */}
                <View className="flex-row justify-between items-start">
                  {/* Sol Taraf: Slot Bilgisi */}
                  <View className="flex-1">
                    {/* Slot Bilgisi */}
                    <View className="flex-row items-center">
                      <View className="bg-[#21BBD5]/20 rounded-lg p-3 mr-4 w-14 h-14 items-center justify-center">
                        <Ionicons name="calendar" size={24} color="#21BBD5" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-gray-400 text-xs mb-1">
                          {slot.date}
                        </Text>
                        <Text className="text-white text-lg font-semibold">
                          {new Date(slot.startDateTime).toLocaleTimeString(
                            "tr-TR",
                            { hour: "2-digit", minute: "2-digit" },
                          )}{" "}
                          -{" "}
                          {new Date(slot.endDateTime).toLocaleTimeString(
                            "tr-TR",
                            { hour: "2-digit", minute: "2-digit" },
                          )}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Sağ Taraf: Badge ve Butonlar */}
                  <View className="ml-3 items-end">
                    {/* Status Badge */}
                    <View
                      className={`px-3 py-1 rounded-full mb-2 ${
                        slotStatus === "scheduled"
                          ? "bg-[#21BBD5]/20"
                          : slotStatus === "completed"
                            ? "bg-[#10B981]/20"
                            : "bg-red-500/20"
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          slotStatus === "scheduled"
                            ? "text-[#21BBD5]"
                            : slotStatus === "completed"
                              ? "text-[#10B981]"
                              : "text-red-400"
                        }`}
                      >
                        {slotStatus === "scheduled"
                          ? "Bekleniyor"
                          : slotStatus === "completed"
                            ? "Onaylandı"
                            : "İptal"}
                      </Text>
                    </View>

                    {/* Butonlar (Bekleme durumunda göster) */}
                    {slotStatus === "scheduled" && (
                      <View className="flex-row gap-2">
                        <TouchableOpacity
                          className="bg-red-500/20 border border-red-500 rounded-lg px-3 py-1.5 items-center justify-center"
                          onPress={() => handleRejectSlot(slot.randevuId)}
                          disabled={isProcessing === slot.randevuId}
                        >
                          {isProcessing === slot.randevuId ? (
                            <ActivityIndicator color="white" size="small" />
                          ) : (
                            <Ionicons name="close" size={14} color="#EF4444" />
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity
                          className="bg-[#21BBD5]/20 border border-[#21BBD5] rounded-lg px-3 py-1.5 items-center justify-center"
                          onPress={() => handleApproveSlot(slot.randevuId)}
                          disabled={isProcessing === slot.randevuId}
                        >
                          {isProcessing === slot.randevuId ? (
                            <ActivityIndicator color="white" size="small" />
                          ) : (
                            <Ionicons
                              name="checkmark"
                              size={14}
                              color="#21BBD5"
                            />
                          )}
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
