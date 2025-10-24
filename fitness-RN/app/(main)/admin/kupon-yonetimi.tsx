import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";

interface MemberNearThreshold {
  id: number;
  name: string;
  entryCount: number;
}

interface CouponWinner {
  id: number;
  name: string;
  couponCode: string;
}

export default function KuponYonetimiScreen() {
  const [membersNearThreshold] = useState<MemberNearThreshold[]>([
    {
      id: 1,
      name: "Mehmet Kaya",
      entryCount: 98,
    },
    {
      id: 2,
      name: "Dilara Kahraman",
      entryCount: 96,
    },
    {
      id: 3,
      name: "Can Yıldız",
      entryCount: 94,
    },
  ]);

  const [couponWinners] = useState<CouponWinner[]>([
    {
      id: 1,
      name: "Mert Aksoy",
      couponCode: "DID100-8Y2K",
    },
    {
      id: 2,
      name: "Gizem Şen",
      couponCode: "DID100-5P9B",
    },
  ]);

  const handleDefineCoupon = (member: MemberNearThreshold) => {
    Alert.alert(
      "Kupon Tanımla",
      `${member.name} için kupon tanımlamak istediğinizden emin misiniz?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Tanımla",
          onPress: () => {
            console.log("Coupon defined for:", member.name);
            // Burada kupon tanımlama işlemi yapılacak
          },
        },
      ]
    );
  };

  const handleCopyCoupon = (winner: CouponWinner) => {
    Alert.alert(
      "Kupon Kodu",
      `${winner.couponCode}\n\nKupon kodu panoya kopyalandı.`,
      [{ text: "Tamam" }]
    );
    console.log("Copied coupon code:", winner.couponCode);
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Kupon Yönetimi"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView
        className="flex-1 mx-6 mt-6"
        showsVerticalScrollIndicator={false}
      >
        {/* 100 Girişe Eşiğine Yaklaşanlar */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="trophy" size={24} color="#F59E0B" />
            <Text className="text-white font-bold text-lg ml-3">
              100 Giriş Eşiğine Yaklaşanlar
            </Text>
          </View>

          {membersNearThreshold.map((member) => (
            <View
              key={member.id}
              className="flex-row items-center justify-between py-3 border-b border-gray-600 last:border-b-0"
            >
              <View className="flex-1">
                <Text className="text-white font-medium text-base">
                  {member.name}
                </Text>
                <Text className="text-gray-400 text-sm mt-1">
                  {member.entryCount} giriş
                </Text>
              </View>

              <TouchableOpacity
                className="bg-[#21BBD5] px-4 py-2 rounded-full"
                onPress={() => handleDefineCoupon(member)}
              >
                <Text className="text-white font-medium text-sm">
                  Kupon Tanımla
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          {membersNearThreshold.length === 0 && (
            <View className="items-center py-8">
              <Ionicons name="trophy-outline" size={48} color="#6B7280" />
              <Text className="text-gray-400 text-center mt-3">
                Eşiğe yaklaşan üye bulunmuyor
              </Text>
            </View>
          )}
        </View>

        {/* Kupon Kazananlar */}
        <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="gift" size={24} color="#A855F7" />
            <Text className="text-white font-bold text-lg ml-3">
              Kupon Kazananlar
            </Text>
          </View>

          {couponWinners.map((winner) => (
            <View
              key={winner.id}
              className="flex-row items-center justify-between py-3 border-b border-gray-600 last:border-b-0"
            >
              <View className="flex-1">
                <Text className="text-white font-medium text-base">
                  {winner.name}
                </Text>
                <Text className="text-gray-400 text-sm mt-1">
                  {winner.couponCode}
                </Text>
              </View>

              <TouchableOpacity
                className="bg-gray-600 px-4 py-2 rounded-full"
                onPress={() => handleCopyCoupon(winner)}
              >
                <Text className="text-white font-medium text-sm">Kopyala</Text>
              </TouchableOpacity>
            </View>
          ))}

          {couponWinners.length === 0 && (
            <View className="items-center py-8">
              <Ionicons name="gift-outline" size={48} color="#6B7280" />
              <Text className="text-gray-400 text-center mt-3">
                Kupon kazanan üye bulunmuyor
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      <RoleBasedBottomNav role="admin" activeTab="home" />
    </View>
  );
}
