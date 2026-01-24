import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from "react-native";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { useMemberProfileStore } from "@/store/member/memberProfileStore";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { couponService, CouponWinner } from "@/services/admin/kuponService";
import { router } from "expo-router";

export default function KuponlarımScreen() {
  const { profile, setProfile } = useMemberProfileStore();
  const { clearAuth } = useAuthStore();
  const [kuponlar, setKuponlar] = useState<CouponWinner[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [couponLimit, setCouponLimit] = useState<number>();
  const [girişSayisi, setGirişSayisi] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const hasAttempted = useRef(false);

  const handleLogout = () => {
    clearAuth();
    router.replace("/(auth)/otp");
  };

  const fetchKuponlar = async () => {
    try {
      setError(null);

      console.log("[Kuponlarim] Profile ID:", profile?.id);

      if (!profile?.id) {
        setError(
          "Profil yüklenemedi. Lütfen çıkış yapıp tekrar giriş yapınız.",
        );
        return;
      }

      // getMyKupons methodu kullan (public endpoint, admin-only değil)
      const data = await couponService.getMyKupons();
      console.log("[Kuponlarim] getMyKupons response:", data);

      // Sadece aktif üyeye ait kuponları filtrele ve hediye gün hesapla
      const myKupons = data.kupons
        .filter((k) => {
          const match = k.id.toString() === profile.id?.toString() && k.aktif;
          console.log(
            `[Kuponlarim] Kontrol: k.id=${k.id} (${typeof k.id}), profile.id=${profile.id} (${typeof profile.id}), aktif=${k.aktif}, match=${match}`,
          );
          return match;
        })
        .map((k) => ({
          ...k,
          hediyeGun: Math.ceil(
            (new Date(k.bitisTarihi).getTime() -
              new Date(k.baslangicTarihi).getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        }));

      console.log("[Kuponlarim] Filtrelenmiş kuponlar:", myKupons);
      setKuponlar(myKupons);
      setCouponLimit(data.limitGun);
      setGirişSayisi(data.girişSayisi);
      console.log(
        "[Kuponlarim] State'e set edilen kuponlar sayısı:",
        myKupons.length,
      );
      console.log("[Kuponlarim] Giriş sayısı:", data.girişSayisi);

      // Kupon varsa profile'ı güncelle (hediye günleri ile - LOCAL STORE ONLY)
      if (myKupons.length > 0) {
        const totalGiftDays = myKupons.reduce(
          (sum, k) => sum + (k.hediyeGun || 0),
          0,
        );
        console.log("[Kuponlarim] Toplam hediye gün:", totalGiftDays);

        // Sadece local store'u güncelle, backend'e istek yapma
        setProfile({
          remainingDays: (profile?.remainingDays || 0) + totalGiftDays,
        });
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error("[Kuponlarim] Hata:", errorMsg);
      console.error("[Kuponlarim] Detaylı hata:", error);

      // 401 Unauthorized - token expired/invalid
      if (errorMsg.includes("401")) {
        setError("Oturunuz sona erdi. Lütfen tekrar giriş yapınız.");
        setTimeout(() => {
          handleLogout();
        }, 1000);
        return;
      }

      setError(errorMsg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // Sadece bir kere çalışsın
    if (hasAttempted.current) return;
    hasAttempted.current = true;

    // Sayfa açıldığında, belirli bir timeout sonra profile'ın yüklenmesini bekle
    const maxRetries = 10; // 10 * 500ms = 5 saniye
    let currentRetry = 0;

    const checkAndFetch = async () => {
      currentRetry++;
      console.log(
        `[Kuponlarim] Profile kontrol ${currentRetry}/${maxRetries}, profile.id=${profile?.id}`,
      );

      if (profile?.id) {
        console.log("[Kuponlarim] Profile yüklendi, kuponlar çekiliyor");
        await fetchKuponlar();
      } else if (currentRetry < maxRetries) {
        console.log(
          "[Kuponlarim] Profile henüz yüklenmedi, 500ms sonra tekrar dene",
        );
        setTimeout(checkAndFetch, 500);
      } else {
        console.log("[Kuponlarim] Max retry ulaşıldı");
        setError(
          "Profil yüklenemedi. Lütfen çıkış yapıp tekrar giriş yapınız.",
        );
        setLoading(false);
      }
    };

    checkAndFetch();
  }, []); // Sadece mount'ta çalış

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader
        title="Kuponlarım"
        showMenuButton={false}
        showBackButton={true}
      />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingVertical: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await fetchKuponlar();
            }}
            tintColor="#21BBD5"
          />
        }
      >
        {/* Giriş Sayısı Kartı */}
        {!loading && !error && (
          <View className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/50 rounded-xl p-4 mb-4 mt-2">
            <Text className="text-gray-300 text-sm mb-1">
              Toplam Giriş Sayısı
            </Text>
            <Text className="text-white text-3xl font-bold">{girişSayisi}</Text>
            <Text className="text-cyan-300 text-xs mt-2">
              Hedef: {couponLimit} giriş
            </Text>
          </View>
        )}

        {error ? (
          <View className="flex-1 items-center justify-center py-12">
            <Ionicons name="alert-circle-outline" size={80} color="#EF4444" />
            <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
              Hata Oluştu
            </Text>
            <Text className="text-gray-400 text-center text-sm mb-4">
              {error}
            </Text>
            {error.includes("401") || error.includes("Authorization") ? (
              <>
                <Text className="text-gray-500 text-xs text-center mb-4 px-4">
                  Oturumunuz sona ermiş. Lütfen tekrar giriş yapınız.
                </Text>
                <TouchableOpacity
                  onPress={handleLogout}
                  className="bg-[#EF4444] px-6 py-3 rounded-lg"
                >
                  <Text className="text-white font-semibold">Çıkış Yap</Text>
                </TouchableOpacity>
              </>
            ) : error.includes("403") ? (
              <>
                <Text className="text-gray-500 text-xs text-center mb-4 px-4">
                  Bu sayfaya erişim izniniz yoktur. Lütfen yöneticiyle iletişime
                  geçiniz.
                </Text>
                <TouchableOpacity
                  onPress={fetchKuponlar}
                  className="bg-[#21BBD5] px-6 py-3 rounded-lg"
                >
                  <Text className="text-white font-semibold">Tekrar Dene</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                onPress={fetchKuponlar}
                className="bg-[#21BBD5] px-6 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold">Tekrar Dene</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : loading ? (
          <View className="flex-1 items-center justify-center py-12">
            <ActivityIndicator size="large" color="#21BBD5" />
            <Text className="text-gray-400 mt-4">Kuponlar yükleniyor...</Text>
          </View>
        ) : (
          <>
            {/* Kampanya Progress Kartı */}
            <View className="bg-gradient-to-r from-[#21BBD5]/20 to-[#0891B2]/20 border border-[#21BBD5]/50 rounded-xl p-4 mb-6 mt-2">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-white text-base font-bold">
                  🎁 Kupon Kampanyası
                </Text>
                <Text className="text-[#21BBD5] font-bold text-sm">
                  {girişSayisi}/{couponLimit} Giriş
                </Text>
              </View>

              {/* Progress Bar */}
              <View className="h-2 bg-[#1F2937] rounded-full overflow-hidden mb-3">
                <View
                  className="h-full bg-gradient-to-r from-[#21BBD5] to-[#0891B2]"
                  style={{
                    width: `${Math.min((girişSayisi / (couponLimit || 1)) * 100, 100)}%`,
                  }}
                />
              </View>

              {/* Stats */}
              <View className="flex-row justify-between">
                <View>
                  <Text className="text-gray-400 text-xs mb-1">
                    Yapılan Giriş
                  </Text>
                  <Text className="text-white font-bold text-lg">
                    {girişSayisi}
                  </Text>
                </View>
                <View className="items-center">
                  <Text className="text-gray-400 text-xs mb-1">Hedef</Text>
                  <Text className="text-white font-bold text-lg">
                    {couponLimit}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-gray-400 text-xs mb-1">Kalan</Text>
                  <Text
                    className={`font-bold text-lg ${
                      girişSayisi >= (couponLimit || 0)
                        ? "text-green-400"
                        : "text-[#21BBD5]"
                    }`}
                  >
                    {Math.max(0, (couponLimit || 0) - girişSayisi)}
                  </Text>
                </View>
              </View>

              {girişSayisi >= (couponLimit || 0) && (
                <View className="mt-3 pt-3 border-t border-[#21BBD5]/30">
                  <Text className="text-green-400 text-sm font-semibold text-center">
                    ✓ Kupon kazanma limitine ulaştınız!
                  </Text>
                </View>
              )}
            </View>

            {kuponlar.length > 0 ? (
              <View className="mb-6">
                <Text className="text-white text-lg font-bold mb-4">
                  Kazanılan Kuponlar ({kuponlar.length})
                </Text>

                {kuponlar.map((kupon, index) => (
                  <View key={index} className="bg-gray-600 rounded-xl p-4 mb-3">
                    <View className="flex-row justify-between items-start mb-2">
                      <View className="flex-1">
                        <Text className="text-white font-bold text-base">
                          Kupon Kazandınız
                        </Text>
                        <Text className="text-blue-100 text-sm mt-1 font-semibold">
                          Kod: {kupon.couponCode}
                        </Text>
                      </View>
                      <View className="bg-green-500 rounded-full px-3 py-1">
                        <Text className="text-white font-bold text-sm">✓</Text>
                      </View>
                    </View>

                    <View className="bg-blue-500/20 border border-blue-400 px-3 py-2 rounded-lg mt-3 ">
                      <Text className="text-white text-s text-right">
                        Başlangıç:{" "}
                        {new Date(kupon.baslangicTarihi).toLocaleDateString(
                          "tr-TR",
                        )}
                      </Text>
                      <Text className="text-white text-s mt-1 text-right">
                        Bitiş:{" "}
                        {new Date(kupon.bitisTarihi).toLocaleDateString(
                          "tr-TR",
                        )}
                      </Text>
                      <Text className="text-green-300 text-s mt-2 text-right font-semibold">
                        🎁 Hediye: {kupon.hediyeGun} Gün
                      </Text>
                      {profile?.remainingDays && kupon.hediyeGun ? (
                        <View className="mt-3 pt-2 border-t border-blue-400">
                          <Text className="text-yellow-300 text-s font-semibold text-right">
                            Yeni Bitiş Tarihi:
                          </Text>
                          <Text className="text-yellow-200 text-s mt-1 text-right font-bold">
                            {new Date(
                              new Date(kupon.bitisTarihi).getTime() +
                                profile.remainingDays * 24 * 60 * 60 * 1000,
                            ).toLocaleDateString("tr-TR")}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View className="flex items-center justify-center py-12">
                <Ionicons name="gift-outline" size={80} color="#6B7280" />
                <Text className="text-white text-lg font-semibold mt-6 mb-2 text-center">
                  Kupon Yok
                </Text>
                <Text className="text-gray-400 text-center text-base">
                  {couponLimit} girişe ulaştığınızda otomatik kupon
                  kazanacaksınız.
                </Text>
              </View>
            )}
          </>
        )}

        {/* Info Banner */}
        <View className="bg-blue-500/20 border border-blue-400 rounded-xl p-4 mb-6 mt-8">
          <View className="flex-row">
            <Ionicons name="information-circle" size={20} color="#60A5FA" />
            <Text className="text-blue-200 text-sm ml-3 flex-1">
              Kazandığınız kuponlar paketinize otomatik olarak eklenmektedir.
            </Text>
          </View>
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </View>
  );
}
