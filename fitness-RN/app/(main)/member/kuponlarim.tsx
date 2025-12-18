import React, { useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useCouponStore } from "@/store/couponStore";
import { useUserProfileStore } from "@/store/userProfileStore";
import { useMemberStore } from "@/store/memberStore";
import { Ionicons } from "@expo/vector-icons";

export default function KuponlarımScreen() {
  const { profile } = useUserProfileStore();
  const { members } = useMemberStore();
  const { coupons, userCoupons, redeemCoupon } = useCouponStore();

  // Get member by phone
  const getMemberByPhone = (phone: string) => {
    const normalizedPhone = phone.replace(/\s/g, "");
    return members.find(
      (member) => member.Telefon?.replace(/\s/g, "") === normalizedPhone
    );
  };

  // Get member's total visits
  const memberVisits = useMemo(() => {
    if (!profile.phone) return 0;
    const member = getMemberByPhone(profile.phone);
    return member?.ToplamGiris || 0;
  }, [profile.phone, members]);

  // Get member ID for context
  const memberId = useMemo(() => {
    if (!profile.phone) return 0;
    const member = getMemberByPhone(profile.phone);
    return member?.UyeId || 0;
  }, [profile.phone, members]);

  // Get user's earned coupons (unredeemed)
  const earnedCoupons = useMemo(() => {
    return userCoupons.filter((uc) => uc.userId === memberId && !uc.isRedeemed);
  }, [userCoupons, memberId]);

  const unlockedCoupons = useMemo(() => {
    return earnedCoupons
      .map((uc) => coupons.find((c) => c.id === uc.couponId))
      .filter((c) => c !== undefined);
  }, [earnedCoupons, coupons]);

  // Get redeemed coupons
  const redeemedCoupons = useMemo(() => {
    return userCoupons.filter((uc) => uc.userId === memberId && uc.isRedeemed);
  }, [userCoupons, memberId]);

  // Calculate progress to next coupon
  const nextCouponThreshold =
    coupons.find((c) => memberVisits < c.requiredVisits)?.requiredVisits || 500;
  const progressPercentage = Math.min(
    (memberVisits / nextCouponThreshold) * 100,
    100
  );

  const handleRedeemCoupon = (couponId: number) => {
    Alert.alert(
      "Kuponu Kullan",
      "Bu kuponu kullanmak istediğinize emin misiniz?",
      [
        {
          text: "İptal",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Evet",
          onPress: () => {
            redeemCoupon(couponId, memberId);
            Alert.alert("Başarılı", "Kupon başarıyla kullanıldı!");
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Kuponlarım" />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingVertical: 16, paddingBottom: 100 }}
      >
        {/* Visit Counter Section */}
        <View className="bg-gradient-to-r from-[#FF6B6B] to-[#FF8E72] rounded-2xl p-6 mb-6">
          <Text className="text-white text-sm font-medium mb-2">
            Toplam Ziyaret
          </Text>
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-white text-3xl font-bold">
              {memberVisits}
            </Text>
            <Text className="text-white/70 text-sm">
              / {nextCouponThreshold}
            </Text>
          </View>

          {/* Progress Bar */}
          <View className="h-2 bg-white/30 rounded-full overflow-hidden">
            <View
              className="h-full bg-white"
              style={{ width: `${progressPercentage}%` }}
            />
          </View>
          <Text className="text-white/70 text-xs mt-2">
            Sonraki hediye: {nextCouponThreshold - memberVisits} ziyaret kaldı
          </Text>
        </View>

        {/* Earned Coupons Info */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Kazanılan Kuponlar ({unlockedCoupons.length})
          </Text>

          {unlockedCoupons.length > 0 ? (
            unlockedCoupons.map((coupon) => {
              const userCoupon = earnedCoupons.find(
                (uc) => uc.couponId === coupon.id
              );

              return (
                <View
                  key={coupon.id}
                  className="bg-yellow-400 rounded-xl p-4 mb-3"
                >
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-1">
                      <Text className="text-black font-bold text-base">
                        {coupon.name}
                      </Text>
                      <Text className="text-black/70 text-sm mt-1">
                        {coupon.description}
                      </Text>
                    </View>
                    <View className="bg-yellow-500 rounded-full px-3 py-1">
                      <Text className="text-black font-bold text-sm">
                        {coupon.rewardMonths}A
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleRedeemCoupon(coupon.id)}
                    className="bg-black rounded-lg py-2 flex-row justify-center items-center mt-3"
                  >
                    <Ionicons name="checkmark-circle" size={16} color="white" />
                    <Text className="text-white font-semibold ml-2">
                      Kuponu Kullan
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })
          ) : (
            <View className="bg-[#3A3D4B] rounded-xl p-4">
              <Text className="text-white/50 text-center">
                Henüz kazanılmış kupon yok
              </Text>
            </View>
          )}
        </View>

        {/* All Coupon Tiers */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Tüm Kupon Seviyeleri
          </Text>

          {coupons.map((coupon) => {
            const isUnlocked = memberVisits >= coupon.requiredVisits;
            const userCoupon = userCoupons.find(
              (uc) => uc.couponId === coupon.id
            );

            return (
              <View
                key={coupon.id}
                className={`rounded-xl p-4 mb-3 border-2 ${
                  isUnlocked
                    ? "bg-[#3A3D4B] border-[#4A4D5B]"
                    : "bg-[#2A2C38] border-[#3A3D4B]"
                }`}
              >
                <View className="flex-row justify-between items-start">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-2">
                      <Ionicons
                        name={isUnlocked ? "lock-open" : "lock-closed"}
                        size={16}
                        color={isUnlocked ? "#FF6B6B" : "#FFFFFF"}
                      />
                      <Text
                        className={`ml-2 font-bold text-base ${
                          isUnlocked ? "text-white" : "text-white/50"
                        }`}
                      >
                        {coupon.name}
                      </Text>
                    </View>
                    <Text
                      className={`text-sm ${
                        isUnlocked ? "text-white/70" : "text-white/40"
                      }`}
                    >
                      {coupon.description}
                    </Text>
                    <Text
                      className={`text-xs mt-2 ${
                        isUnlocked ? "text-white/60" : "text-white/30"
                      }`}
                    >
                      Gerekli: {coupon.requiredVisits} ziyaret
                    </Text>
                  </View>
                  <View
                    className={`rounded-lg px-3 py-2 ${
                      isUnlocked ? "bg-[#FF6B6B]" : "bg-[#3A3D4B]"
                    }`}
                  >
                    <Text
                      className={`font-bold text-sm ${
                        isUnlocked ? "text-white" : "text-white/40"
                      }`}
                    >
                      {coupon.rewardMonths}A
                    </Text>
                  </View>
                </View>

                {userCoupon?.redeemedAt && (
                  <View className="mt-3 pt-3 border-t border-[#3A3D4B]">
                    <Text className="text-green-400 text-xs">
                      ✓{" "}
                      {new Date(userCoupon.redeemedAt).toLocaleDateString(
                        "tr-TR"
                      )}{" "}
                      tarihinde kullanıldı
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Used Coupons Section */}
        {redeemedCoupons.length > 0 && (
          <View className="mb-6">
            <Text className="text-white text-lg font-bold mb-4">
              Kullanılan Kuponlar ({redeemedCoupons.length})
            </Text>

            {redeemedCoupons.map((userCoupon) => {
              const coupon = coupons.find((c) => c.id === userCoupon.couponId);
              if (!coupon) return null;

              return (
                <View
                  key={userCoupon.couponId}
                  className="bg-[#3A3D4B]/50 rounded-xl p-4 mb-3 border border-white/10"
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text className="text-white/50 font-semibold text-sm line-through">
                        {coupon.name}
                      </Text>
                      <Text className="text-white/30 text-xs mt-1">
                        {userCoupon.redeemedAt &&
                          new Date(userCoupon.redeemedAt).toLocaleDateString(
                            "tr-TR"
                          )}{" "}
                        tarihinde kullanıldı
                      </Text>
                    </View>
                    <Ionicons name="checkmark-done" size={20} color="#4ADE80" />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Info Banner */}
        <View className="bg-blue-500/20 border border-blue-400 rounded-xl p-4 mb-6">
          <View className="flex-row">
            <Ionicons name="information-circle" size={20} color="#60A5FA" />
            <Text className="text-blue-200 text-sm ml-3 flex-1">
              Her 10 ziyarete 1 aylık üyelik hediye! Kuponlarınızı "Kuponu
              Kullan" butonuyla kullanabilirsiniz.
            </Text>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
