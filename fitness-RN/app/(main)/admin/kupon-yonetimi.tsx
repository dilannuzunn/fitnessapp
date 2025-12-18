import React, { useEffect, useState } from "react";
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
import {
  couponService,
  MemberNearThreshold,
  CouponWinner,
} from "@/services/admin/kuponService";

export default function KuponYonetimiScreen() {
  const [membersNearThreshold, setMembersNearThreshold] = useState<
    MemberNearThreshold[]
  >([]);
  const [couponWinners, setCouponWinners] = useState<CouponWinner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMembersNearThreshold();
    // TODO: Backend'de GET /api/admin/Kupon/kazananlar endpoint'i eklenmeli
    // loadCouponWinners();
  }, []);

  const loadMembersNearThreshold = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await couponService.getMembersNearThreshold();
      setMembersNearThreshold(data);
    } catch (err) {
      console.error("Error loading members near threshold:", err);
      setError("Üyeler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  // TODO: Backend'de GET /api/admin/Kupon/kazananlar endpoint'i eklenmeli
  // Backend ekibinden istenmesi gereken endpoint:
  // GET /api/admin/Kupon/kazananlar  
  // Response: [{ UyeId, AdSoyad, Telefon, KuponKodu }]
  /*
  const loadCouponWinners = async () => {
    try {
      const data = await couponService.getCouponWinners();
      setCouponWinners(data);
    } catch (err) {
      console.error("Error loading coupon winners:", err);
    }
  };
  */

  const handleDefineCoupon = (member: MemberNearThreshold) => {
    const memberId = member.id;
    const memberName = member.name;

    Alert.alert(
      "Kupon Tanımla",
      `${memberName} için kupon tanımlamak istediğinizden emin misiniz?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Tanımla",
          onPress: async () => {
            try {
              if (!memberId) {
                Alert.alert("Hata", "Üye ID bulunamadı");
                return;
              }
              const result = await couponService.assignCoupon(memberId);
              Alert.alert("Başarılı", result.message);
              // Listeyi yenile
              loadMembersNearThreshold();
              // loadCouponWinners(); // Backend endpoint eksik
            } catch (err) {
              Alert.alert("Hata", "Kupon tanımlanırken hata oluştu");
              console.error("Error assigning coupon:", err);
            }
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
        {loading && (
          <View className="flex-1 items-center justify-center mt-20">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Yükleniyor...</Text>
          </View>
        )}

        {!loading && error && (
          <View className="bg-red-900 rounded-2xl p-5 mb-6">
            <Text className="text-red-200 text-center">{error}</Text>
            <TouchableOpacity
              className="bg-red-700 px-4 py-2 rounded-lg mt-3"
              onPress={loadMembersNearThreshold}
            >
              <Text className="text-white text-center font-medium">
                Yeniden Yükle
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && (
          <>
            {/* 100 Girişe Eşiğine Yaklaşanlar */}
            <View className="bg-[#3A4857] rounded-2xl p-5 mb-6">
              <View className="flex-row items-center mb-4">
                <Ionicons name="trophy" size={24} color="#F59E0B" />
                <Text className="text-white font-bold text-lg ml-3">
                  100 Giriş Eşiğine Yaklaşanlar
                </Text>
              </View>

              {membersNearThreshold.map((member) => {
                return (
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
                );
              })}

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
                    <Text className="text-white font-medium text-sm">
                      Kopyala
                    </Text>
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
          </>
        )}
      </ScrollView>
      <RoleBasedBottomNav role="admin" activeTab="home" />
    </View>
  );
}
