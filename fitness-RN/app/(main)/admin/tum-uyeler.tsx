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

  // Zustand store
  const { members, loading, loadMembers, updateMemberLocally } =
    useMemberStore();

  // Sayfa yüklendiğinde üyeleri getir
  useEffect(() => {
    loadMembers();
  }, []);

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

      // Telefon numarasından ID bul
      const memberId = await memberService.getMemberIdByPhone(member.Telefon);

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
        typeof rawGender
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
          const existingMember = members.find(
            (m) =>
              m.Id === memberId ||
              m.Telefon === (memberData.phone || memberData.Telefon)
          );
          const oldPhotoUrl = existingMember?.Fotograf;

          // 1. Backend'e gönder (Arka planda çalışsın)
          await memberService.updateMember(memberId, memberData);
          const finalPhoto =
            memberData.fotograf?.uri || memberData.Fotograf || oldPhotoUrl;
          // 2. EKRANI ANINDA GÜNCELLE (Service'i bekleme, tekrar load yapma)
          // Modal'dan gelen veriyi, listedeki kartın formatına çeviriyoruz.
          const updatedListItem = {
            Id: memberId,
            // Modal 'Ad' ve 'Soyad'ı ayrı gönderiyor (EditMemberModal'da yapmıştık)
            Ad: memberData.Ad || memberData.name.split(" ")[0],
            Soyad:
              memberData.Soyad || memberData.name.split(" ").slice(1).join(" "),
            // Modal 'phone' diyor, Liste 'Telefon' bekliyor
            Telefon: memberData.phone || memberData.Telefon,
            // Modal 'package' diyor, Liste 'PaketAdi' bekliyor
            PaketAdi: memberData.package || memberData.PaketAdi,
            // Fotoğraf varsa onu da güncelle
            Fotograf: finalPhoto,
            Cinsiyet: memberData.Cinsiyet,
          };

          // Store'daki özel fonksiyonu tetikle (Listeyi yeniden çekmeden RAM'de günceller)
          if (updateMemberLocally) {
            updateMemberLocally(updatedListItem);
          } else {
            // Eğer store güncellenmediyse mecburen loadMembers (Yedek)
            await loadMembers();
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
          await loadMembers();

          Alert.alert("Başarılı", "Yeni üye sisteme eklendi.");
        }

        // Her durumda modalı kapat
        handleCloseModal();
      } catch (error) {
        console.error("Save member error:", error);
        Alert.alert("Hata", "İşlem sırasında bir hata oluştu.");
      }
    },
    [loadMembers, handleCloseModal, updateMemberLocally] // updateMemberLocally dependency eklemeyi unutma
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

  // Filtrelenmiş üyeler - backend MemberResponse formatına göre
  const filteredMembers = members.filter((member) => {
    const fullName = `${member.Ad} ${member.Soyad}`.toLowerCase();
    const searchLower = searchText.toLowerCase();
    return (
      fullName.includes(searchLower) ||
      member.Telefon.toLowerCase().includes(searchLower)
    );
  });

  console.log("=== RENDER DEBUG ===");
  console.log("Total members:", members.length);
  console.log("Filtered members:", filteredMembers.length);
  console.log("Search text:", searchText);
  console.log("Is loading:", loading);
  console.log("=== RENDER DEBUG END ===");

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Tüm Üyeler" showMenuButton={false} />

      {/* Search and Filter */}
      <View className="px-4 py-3">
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
      {loading && (
        <View className="px-4 py-2">
          <ActivityIndicator size="small" color="#21BBD5" />
          <Text className="text-white mt-2 text-center">Yükleniyor...</Text>
        </View>
      )}

      {/* Members List */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {filteredMembers.length > 0 ? (
          filteredMembers.map((member, index) => (
            <BackendMemberCard
              key={`${member.Telefon}-${index}`} // Telefon + index'i key olarak kullan
              member={member}
              onEdit={handleEditMember}
            />
          ))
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

      <RoleBasedBottomNav role="admin" activeTab="members" />
    </View>
  );
}
