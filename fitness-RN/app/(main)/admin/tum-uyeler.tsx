import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput as RNTextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import EditMemberModal from "@/components/EditMemberModal";
import BackendMemberCard from "@/components/BackendMemberCard";
import { Ionicons } from "@expo/vector-icons";
import { useMemberStore } from "@/store/memberStore";
import { memberService } from "@/services/admin/uyeService";

export default function TumUyelerScreen() {
  const [searchText, setSearchText] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"aktif" | "pasif">("aktif");
  const [activeMembers, setActiveMembers] = useState<any[]>([]);
  const [passiveMembers, setPassiveMembers] = useState<any[]>([]);
  const [tabLoading, setTabLoading] = useState(false);

  // Paket ekle modal'ı için state
  const [showPackageModal, setShowPackageModal] = useState(false);
  const [selectedPassiveMember, setSelectedPassiveMember] = useState<any>(null);
  const [availablePackages, setAvailablePackages] = useState<any[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [packageLoading, setPackageLoading] = useState(false);

  // Zustand store
  const { loading, updateMemberLocally } = useMemberStore();

  // Aktif ve pasif üyeleri getir
  useEffect(() => {
    loadTabMembers();
  }, []);

  const loadTabMembers = async () => {
    setTabLoading(true);
    try {
      const [aktif, pasif] = await Promise.all([
        memberService.getActiveMembers(),
        memberService.getPassiveMembers(),
      ]);
      setActiveMembers(aktif || []);
      setPassiveMembers(pasif || []);
    } catch (error) {
      console.error("Error loading members:", error);
      Alert.alert("Hata", "Üyeler yüklenirken hata oluştu");
    } finally {
      setTabLoading(false);
    }
  };

  // Tarih formatını düzenle (ISO string'den DD.MM.YYYY formatına)
  const formatDateForDisplay = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const day = date.getDate().toString().padStart(2, "0");
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const year = date.getFullYear();
      return `${day}.${month}.${year}`;
    } catch (error) {
      return "";
    }
  };

  const handleEditMember = useCallback(async (member: any) => {
    try {
      console.log("Getting member details for:", member.Ad, member.Soyad);

      // Member ID'yi doğrudan kullan
      const memberId = member.Id;

      if (!memberId) {
        Alert.alert("Hata", "Üye bilgileri bulunamadı");
        return;
      }

      // Üye detaylarını al
      const memberDetails = await memberService.getMemberDetailById(memberId);
      console.log("Member details from backend:", memberDetails);

      // Paket bilgisini aktif listeden al (daha güncel)
      let packageInfo = member.PaketAdi || "Paket Yok";

      const rawGender =
        memberDetails.Cinsiyet !== undefined
          ? memberDetails.Cinsiyet
          : (memberDetails as any).cinsiyet;
      console.log(
        "DEBUG GENDER - Ham Veri:",
        rawGender,
        "Tipi:",
        typeof rawGender,
      );
      let genderString = "Erkek"; // Varsayılan

      // Kontrol 1: Sayısal 1 veya String "1" gelirse -> Kadın
      if (Number(rawGender) === 1) {
        genderString = "Kadın";
      }
      // Kontrol 2: Direkt yazı olarak "Kadın" veya "Kadin" gelirse
      else if (
        typeof rawGender === "string" &&
        (rawGender.toLowerCase() === "kadın" ||
          rawGender.toLowerCase() === "kadin")
      ) {
        genderString = "Kadın";
      }
      console.log("DEBUG GENDER - Sonuç:", genderString);

      // Frontend formatına çevir
      const editMemberData = {
        id: memberDetails.Id,
        name: `${memberDetails.Ad} ${memberDetails.Soyad}`,
        phone: memberDetails.Telefon,
        email: memberDetails.Email || "",
        package: packageInfo,
        birthDate: memberDetails.DogumTarihi
          ? formatDateForDisplay(memberDetails.DogumTarihi)
          : "",
        gender: genderString,
        emergencyContact: memberDetails.AcilDurumTel || "",
        notes: memberDetails.Notlar || "",
        fotograf: memberDetails.Fotograf || null,
      };

      console.log("Edit member data for modal:", editMemberData);
      setEditingMember(editMemberData);
      setShowEditModal(true);
    } catch (error) {
      console.error("Edit member error:", error);
      Alert.alert("Hata", "Üye bilgileri yüklenirken hata oluştu");
    }
  }, []);

  const handleAddMember = useCallback(() => {
    setEditingMember(null);
    setShowEditModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowEditModal(false);
    setEditingMember(null);
  }, []);

  const handleSaveMember = useCallback(
    async (memberData: any) => {
      try {
        console.log("Saving member data:", memberData);

        // Backend formatından gelen Id'yi kontrol et
        const memberId = memberData.id || memberData.Id;

        if (memberId) {
          console.log("Updating member ID:", memberId);
          const currentDisplayMembers =
            activeTab === "aktif" ? activeMembers : passiveMembers;
          const existingMember = currentDisplayMembers.find(
            (m) =>
              m.Id === memberId ||
              m.Telefon === (memberData.phone || memberData.Telefon),
          );

          // 1. Backend'e gönder
          await memberService.updateMember(memberId, memberData);
          console.log("Member updated on backend");

          // 2. EKRANI ANINDA GÜNCELLE
          // Backend'den update response almadığımız için, fotoğraf durumuna göre karar ver:
          // - Eğer modal'da yeni fotoğraf seçilmemişse (fotograf: null), eski fotoğrafı koru
          // - Yeni fotoğraf seçilmişse ama Firebase dosya object'i de göndermemiş olmayabilir

          let finalPhoto = existingMember?.Fotograf;
          if (
            memberData.fotograf &&
            typeof memberData.fotograf === "object" &&
            memberData.fotograf.uri
          ) {
            // Modal'da dosya seçilmişse, yeni local path göster (backend upload olana kadar)
            finalPhoto = memberData.fotograf.uri;
            console.log("New photo selected, using local URI:", finalPhoto);
          }
          console.log("Final photo URL:", finalPhoto);

          // Modal'dan gelen veriyi, listedeki kartın formatına çeviriyoruz.
          // Paket adı: modal'dan gelen package'i tercih et, yoksa eski PaketAdi'yi koru
          const paketAdi =
            memberData.package ||
            existingMember?.PaketAdi ||
            memberData.PaketAdi ||
            "Paket Yok";

          const updatedListItem = {
            id: memberId,
            Id: memberId,
            Ad: memberData.Ad || memberData.name.split(" ")[0],
            Soyad:
              memberData.Soyad || memberData.name.split(" ").slice(1).join(" "),
            Telefon: memberData.phone || memberData.Telefon,
            PaketAdi: paketAdi,
            Fotograf: finalPhoto,
            Cinsiyet: memberData.Cinsiyet,
          };

          // Paket değişti mi kontrol et
          const paketDegisti =
            existingMember &&
            existingMember.PaketAdi !== paketAdi &&
            paketAdi !== "Paket Yok";

          // Paket değişti ise aboneliği güncelle
          if (paketDegisti && memberData.selectedPackageId) {
            try {
              console.log(
                "Paket değişti, abonelik güncelleniyor. Paket ID:",
                memberData.selectedPackageId,
              );
              await memberService.updateMemberSubscription(
                memberId,
                memberData.selectedPackageId,
              );
              console.log("Abonelik başarıyla güncellendi");
            } catch (error) {
              console.error("Abonelik güncelleme hatası:", error);
              Alert.alert(
                "Uyarı",
                "Üye bilgileri güncellendi ama paket değişimi uygulanamadı",
              );
            }
          }

          // Store'daki özel fonksiyonu tetikle
          if (updateMemberLocally) {
            updateMemberLocally(updatedListItem);
            // Paket değişti ise, paket detaylarını almak için listeyi yenile
            if (paketDegisti) {
              setTimeout(() => {
                loadTabMembers();
              }, 500);
            }
          } else {
            await loadTabMembers();
          }

          Alert.alert("Başarılı", "Üye bilgileri güncellendi");
        } else {
          // ============================================================
          // EKLEME İŞLEMİ (ADD)
          // ============================================================

          // Yeni üye için ID'leri temizle
          const { id, Id, ...newMemberData } = memberData;

          // Otomatik Email Oluşturma (Eğer boşsa)
          if (!newMemberData.Email && !newMemberData.email) {
            const timestamp = Date.now();
            newMemberData.Email = `uye.${timestamp}@fitness.com`;
          }

          console.log("Adding new member:", newMemberData);
          await memberService.addMember(newMemberData);

          // Yeni eklenen üyenin ID'sini bilmediğimiz için burada mecburen listeyi yeniliyoruz
          await loadTabMembers();

          Alert.alert("Başarılı", "Yeni üye sisteme eklendi.");
        }

        // Her durumda modalı kapat
        handleCloseModal();
      } catch (error) {
        console.error("Save member error:", error);
        Alert.alert("Hata", "İşlem sırasında bir hata oluştu.");
      }
    },
    [loadTabMembers, handleCloseModal, updateMemberLocally], // updateMemberLocally dependency eklemeyi unutma
  );

  const handleDeleteMember = useCallback(async (memberId: number) => {
    Alert.alert("Üye Sil", "Bu üyeyi silmek istediğinizden emin misiniz?", [
      {
        text: "İptal",
        style: "cancel",
      },
      {
        text: "Sil",
        style: "destructive",
        onPress: async () => {
          try {
            await useMemberStore.getState().deleteMember(memberId);
            Alert.alert("Başarılı", "Üye silindi");
          } catch (error) {
            console.error("Delete member error:", error);
            Alert.alert("Hata", "Üye silinirken bir hata oluştu");
          }
        },
      },
    ]);
  }, []);

  // Pasif üyeye paket ekle
  const handleAddPackageToPassiveMember = useCallback(async (member: any) => {
    setSelectedPassiveMember(member);
    setSelectedPackage(null);
    setPackageLoading(true);

    try {
      const packages = await memberService.getAllPackages();
      setAvailablePackages(packages || []);
      setShowPackageModal(true);
    } catch (error) {
      console.error("Error loading packages:", error);
      Alert.alert("Hata", "Paketler yüklenirken hata oluştu");
    } finally {
      setPackageLoading(false);
    }
  }, []);

  // Paket seçerek pasif üyeyi aktif et
  const handleActivatePassiveMemberWithPackage = useCallback(async () => {
    if (!selectedPassiveMember || !selectedPackage) {
      Alert.alert("Hata", "Lütfen paket seçiniz");
      return;
    }

    try {
      setPackageLoading(true);
      await memberService.activatePassiveMember(
        selectedPassiveMember.Id,
        selectedPackage.paket_id,
      );

      // Listeyi yenile
      await loadTabMembers();

      Alert.alert(
        "Başarılı",
        `${selectedPassiveMember.Ad} ${selectedPassiveMember.Soyad} ${selectedPackage.paket_adi} paketiyle aktif edildi`,
      );

      setShowPackageModal(false);
      setSelectedPassiveMember(null);
      setSelectedPackage(null);
    } catch (error: any) {
      console.error("Activate member error:", error);
      Alert.alert("Hata", error.message || "Üye aktif edilirken hata oluştu");
    } finally {
      setPackageLoading(false);
    }
  }, [selectedPassiveMember, selectedPackage, loadTabMembers]);

  // Filtrelenmiş üyeler
  const currentMembers = activeTab === "aktif" ? activeMembers : passiveMembers;
  const filteredMembers = currentMembers.filter((member) => {
    const fullName = `${member.Ad} ${member.Soyad}`.toLowerCase();
    const searchLower = searchText.toLowerCase();
    return (
      fullName.includes(searchLower) ||
      member.Telefon.toLowerCase().includes(searchLower)
    );
  });

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Tüm Üyeler" showMenuButton={false} />

      {/* Tab Bar */}
      <View className="px-4 py-4">
        <View className="flex-row bg-[#3A4857] rounded-xl p-1">
          <TouchableOpacity
            className={`flex-1 py-3 rounded-lg ${
              activeTab === "aktif" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
            onPress={() => setActiveTab("aktif")}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === "aktif" ? "text-white" : "text-gray-400"
              }`}
            >
              Aktif Üyeler
            </Text>
            <Text
              className={`text-center text-sm mt-1 ${
                activeTab === "aktif" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {activeMembers.length}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 py-3 rounded-lg ${
              activeTab === "pasif" ? "bg-[#21BBD5]" : "bg-transparent"
            }`}
            onPress={() => setActiveTab("pasif")}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === "pasif" ? "text-white" : "text-gray-400"
              }`}
            >
              Pasif Üyeler
            </Text>
            <Text
              className={`text-center text-sm mt-1 ${
                activeTab === "pasif" ? "text-blue-100" : "text-gray-500"
              }`}
            >
              {passiveMembers.length}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search and Filter */}
      <View className="px-4 py-2">
        <View className="flex-row items-center bg-[#3A4857] rounded-xl px-4 py-3 mb-3">
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <RNTextInput
            className="flex-1 text-white ml-3"
            placeholder="İsim ara"
            placeholderTextColor="#9CA3AF"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {/* Loading indicator */}
      {tabLoading && (
        <View className="px-4 py-2">
          <ActivityIndicator size="small" color="#21BBD5" />
          <Text className="text-white mt-2 text-center">Yükleniyor...</Text>
        </View>
      )}

      {/* Members List */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {filteredMembers.length > 0 ? (
          filteredMembers.map((member, index) =>
            activeTab === "pasif" ? (
              // Pasif üyelerde: Paket ekle butonu
              <View
                key={`${member.Telefon}-${index}`}
                className="bg-[#3A4857] rounded-2xl p-4 mb-4"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-white text-lg font-semibold">
                      {member.Ad} {member.Soyad}
                    </Text>
                    <Text className="text-gray-400 text-sm mt-1">
                      {member.Telefon}
                    </Text>
                    <Text className="text-red-400 text-xs mt-2">Pasif Üye</Text>
                  </View>
                  <TouchableOpacity
                    className="bg-[#21BBD5] px-4 py-2 rounded-lg ml-2"
                    onPress={() => handleAddPackageToPassiveMember(member)}
                  >
                    <Text className="text-white text-sm font-semibold">
                      Paket Ekle
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              // Aktif üyelerde: Normal edit butonu
              <BackendMemberCard
                key={`${member.Telefon}-${index}`}
                member={member}
                onEdit={handleEditMember}
              />
            ),
          )
        ) : (
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="people-outline" size={64} color="#6B7280" />
            <Text className="text-gray-400 text-lg mt-4 mb-2">
              {searchText ? "Arama sonucu bulunamadı" : "Henüz üye bulunmuyor"}
            </Text>
            <Text className="text-gray-500 text-sm text-center px-8">
              {searchText
                ? "Farklı anahtar kelimeler deneyin"
                : "Yeni üye eklemek için + butonuna tıklayın"}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add Member FAB */}
      <TouchableOpacity
        className="absolute bottom-20 right-6 w-14 h-14 bg-[#21BBD5] rounded-full items-center justify-center shadow-lg"
        style={{ elevation: 8 }}
        onPress={handleAddMember}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      <EditMemberModal
        visible={showEditModal}
        member={editingMember}
        onClose={handleCloseModal}
        onSave={handleSaveMember}
        onDelete={handleDeleteMember}
      />

      {/* Paket Seçme Modal'ı */}
      {showPackageModal && (
        <View
          className="absolute inset-0 bg-black/50 flex items-center justify-center"
          style={{ zIndex: 1000 }}
        >
          <View
            className="bg-[#2A2C38] rounded-2xl p-6 w-11/12"
            style={{ maxHeight: "80%" }}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-xl font-bold">Paket Seçin</Text>
              <TouchableOpacity onPress={() => setShowPackageModal(false)}>
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>

            {selectedPassiveMember && (
              <Text className="text-gray-300 text-sm mb-4">
                {selectedPassiveMember.Ad} {selectedPassiveMember.Soyad} için
                paket seçiniz
              </Text>
            )}

            <ScrollView
              className="mb-6"
              nestedScrollEnabled
              showsVerticalScrollIndicator={true}
              style={{ maxHeight: 300 }}
            >
              {packageLoading ? (
                <ActivityIndicator size="large" color="#21BBD5" />
              ) : availablePackages.length > 0 ? (
                availablePackages.map((pkg) => (
                  <TouchableOpacity
                    key={pkg.paket_id}
                    className={`p-4 rounded-lg mb-3 border-2 ${
                      selectedPackage?.paket_id === pkg.paket_id
                        ? "bg-[#21BBD5]/30 border-[#21BBD5]"
                        : "bg-[#3A4857] border-[#3A4857]"
                    }`}
                    onPress={() => setSelectedPackage(pkg)}
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="text-white font-semibold">
                          {pkg.paket_adi}
                        </Text>
                        <Text className="text-gray-400 text-sm mt-1">
                          {pkg.sure_gun} gün
                        </Text>
                        {pkg.fiyat && (
                          <Text className="text-[#21BBD5] text-sm font-semibold mt-1">
                            ₺{pkg.fiyat}
                          </Text>
                        )}
                      </View>
                      {selectedPackage?.paket_id === pkg.paket_id && (
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color="#21BBD5"
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <Text className="text-gray-400 text-center">
                  Paket bulunamadı
                </Text>
              )}
            </ScrollView>

            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 bg-gray-600 px-4 py-3 rounded-lg"
                onPress={() => setShowPackageModal(false)}
              >
                <Text className="text-white text-center font-semibold">
                  İptal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 px-4 py-3 rounded-lg ${
                  selectedPackage ? "bg-[#21BBD5]" : "bg-gray-600"
                }`}
                disabled={!selectedPackage || packageLoading}
                onPress={handleActivatePassiveMemberWithPackage}
              >
                <Text className="text-white text-center font-semibold">
                  {packageLoading ? "Kaydediliyor..." : "Kaydet"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      <RoleBasedBottomNav role="admin" activeTab="members" />
    </View>
  );
}
