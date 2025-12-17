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
import { memberService, type MemberResponse } from "@/services/admin/uyeService";

export default function TumUyelerScreen() {
  const [searchText, setSearchText] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [members, setMembers] = useState<MemberResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Backend'den üyeleri getir
  const fetchMembers = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log("=== FETCHING MEMBERS ===");
      const data = await memberService.getAllMembers();
      console.log("Members data received:", data);
      console.log("Number of members:", data.length);
      console.log("First member (if exists):", data[0]);
      setMembers(data);
      console.log("Members state updated");
      console.log("=== FETCH MEMBERS END ===");
    } catch (error) {
      console.error("Fetch members error:", error);
      Alert.alert("Hata", "Üyeler yüklenirken bir hata oluştu");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sayfa yüklendiğinde üyeleri getir
  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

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
      setIsLoading(true);

      // Üyenin ID'sini backend'ten telefon ile bul
      console.log(
        "Getting member ID for:",
        member.Ad,
        member.Soyad,
        member.Telefon
      );

      try {
        // Önce aktif abonelikli üye listesinden paket bilgisini al
        let packageInfo = member.PaketAdi || "";
        console.log("Initial package info from member:", packageInfo);

        try {
          const activeResponse = await fetch(
            `http://localhost:5196/api/Uye/liste`
          );
          if (activeResponse.ok) {
            const activeMembers = await activeResponse.json();
            console.log("Active members list:", activeMembers);
            const activeMember = activeMembers.find(
              (m: any) => m.Telefon === member.Telefon
            );
            console.log("Found active member:", activeMember);
            if (activeMember && activeMember.PaketAdi) {
              packageInfo = activeMember.PaketAdi;
              console.log(
                "Updated package info from active list:",
                packageInfo
              );
            } else {
              console.log(
                "No package info found in active member or member not found"
              );
            }
          } else {
            console.log(
              "Failed to get active members list:",
              activeResponse.status
            );
          }
        } catch (packageError) {
          console.log(
            "Error getting package info from active list:",
            packageError
          );
        }

        // Tüm üyeleri çek ve telefon numarası ile ID'yi eşleştir
        const allMembersResponse = await fetch(
          `http://localhost:5196/api/Uye/kullanici-listesi-Ders`
        );
        if (allMembersResponse.ok) {
          const allMembers = await allMembersResponse.json();
          const foundMember = allMembers.find(
            (m: any) => m.Telefon === member.Telefon
          );

          if (foundMember) {
            console.log("Found member with ID:", foundMember.kullanici_id);

            // Üyenin tam detaylarını backend'ten al
            try {
              const memberDetailsResponse = await fetch(
                `http://localhost:5196/api/Uye/${foundMember.kullanici_id}`
              );

              if (memberDetailsResponse.ok) {
                const memberDetails = await memberDetailsResponse.json();
                console.log("Member details from backend:", memberDetails);
                console.log(
                  "Cinsiyet value:",
                  memberDetails.Cinsiyet,
                  "Type:",
                  typeof memberDetails.Cinsiyet
                );

                // Modal için üye verisini hazırla
                const editMemberData = {
                  id: memberDetails.Id,
                  name: `${memberDetails.Ad} ${memberDetails.Soyad}`,
                  phone: memberDetails.Telefon,
                  email: memberDetails.Email || "",
                  package: packageInfo, // Aktif listeden alınan paket bilgisi
                  birthDate: memberDetails.DogumTarihi
                    ? formatDateForDisplay(memberDetails.DogumTarihi)
                    : "",
                  gender: (() => {
                    const cinsiyet = memberDetails.Cinsiyet;
                    console.log(
                      "Processing gender:",
                      cinsiyet,
                      "Type:",
                      typeof cinsiyet
                    );

                    if (
                      cinsiyet === 1 ||
                      cinsiyet === "kadin" ||
                      cinsiyet === "Kadın"
                    )
                      return "Kadın";
                    if (
                      cinsiyet === 0 ||
                      cinsiyet === "erkek" ||
                      cinsiyet === "Erkek"
                    )
                      return "Erkek";

                    // Default olarak Erkek
                    return "Erkek";
                  })(),
                  emergencyContact: memberDetails.AcilDurumTel || "",
                  notes: memberDetails.Notlar || "",
                };

                console.log(
                  "Gender mapping result:",
                  memberDetails.Cinsiyet,
                  "->",
                  editMemberData.gender
                );
                console.log("Edit member data for modal:", editMemberData);
                setEditingMember(editMemberData);
                setShowEditModal(true);
              } else {
                console.log("Member detail endpoint failed, using basic data");
                throw new Error("Detail endpoint failed");
              }
            } catch (detailError) {
              console.log("Using basic member data due to error:", detailError);

              // Detay alınamazsa temel bilgileri kullan
              const editMemberData = {
                id: foundMember.kullanici_id,
                name: `${member.Ad} ${member.Soyad}`,
                phone: member.Telefon,
                email: member.Email || "",
                package: member.PaketAdi,
                birthDate: member.DogumTarihi
                  ? formatDateForDisplay(member.DogumTarihi)
                  : "",
                gender:
                  member.Cinsiyet === 1
                    ? "Kadın"
                    : member.Cinsiyet === 0
                    ? "Erkek"
                    : "",
                emergencyContact: member.AcilDurumTel || "",
                notes: member.Notlar || "",
              };

              setEditingMember(editMemberData);
              setShowEditModal(true);
            }
          } else {
            Alert.alert("Hata", "Üye bilgileri bulunamadı");
          }
        } else {
          Alert.alert("Hata", "Üye bilgileri alınamadı");
        }
      } catch (apiError) {
        console.error("API Error:", apiError);
        Alert.alert("Hata", "Backend bağlantı hatası");
      }
    } catch (error) {
      console.error("Edit member error:", error);
      Alert.alert("Hata", "Üye bilgileri yüklenirken hata oluştu");
    } finally {
      setIsLoading(false);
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
        setIsLoading(true);

        console.log("Received member data:", memberData);
        console.log(
          "Member ID check (id):",
          memberData.id,
          "Type:",
          typeof memberData.id
        );
        console.log(
          "Member ID check (Id):",
          memberData.Id,
          "Type:",
          typeof memberData.Id
        );

        // Backend formatından gelen Id'yi kontrol et
        const memberId = memberData.Id || memberData.id;

        if (memberId && memberId !== null && memberId !== 0) {
          // Mevcut üyeyi güncelle
          console.log("Updating existing member with ID:", memberId);
          await memberService.updateMember(memberId, memberData);
          Alert.alert("Başarılı", "Üye bilgileri güncellendi");
        } else {
          // Yeni üye ekle - id'leri kaldır
          const { id, Id, ...newMemberData } = memberData;

          // Email alanının dolu olmasını sağla - benzersiz email oluştur
          console.log("Original email:", newMemberData.Email);
          if (!newMemberData.Email || newMemberData.Email.trim() === "") {
            const timestamp = Date.now();
            newMemberData.Email = `uye.${timestamp}@fitness.com`;
            console.log("Generated email:", newMemberData.Email);
          } else {
            console.log("Using provided email:", newMemberData.Email);
          }

          console.log("Adding new member with email:", newMemberData.Email);
          console.log("Full member data:", newMemberData);
          await memberService.addMember(newMemberData);
          Alert.alert(
            "Başarılı",
            `${newMemberData.Ad} ${newMemberData.Soyad} başarıyla sisteme eklendi ve ${newMemberData.PaketAdi} paketine abone oldu.`
          );
        }

        // Abonelik işleminin tamamlanması için bekleme
        console.log("Waiting for subscription to be processed...");
        await new Promise((resolve) => setTimeout(resolve, 3000));

        // Listeyi yenile
        await fetchMembers();

        // Modal'ı kapat
        handleCloseModal();
      } catch (error) {
        console.error("Save member error:", error);
        Alert.alert("Hata", "Üye kaydedilirken bir hata oluştu");
      } finally {
        setIsLoading(false);
      }
    },
    [fetchMembers, handleCloseModal]
  );

  const handleDeleteMember = useCallback(
    async (memberId: number) => {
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
              setIsLoading(true);
              await memberService.deleteMember(memberId);
              Alert.alert("Başarılı", "Üye silindi");
              await fetchMembers();
            } catch (error) {
              console.error("Delete member error:", error);
              Alert.alert("Hata", "Üye silinirken bir hata oluştu");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]);
    },
    [fetchMembers]
  );

  const handleTestSubscription = async () => {
    try {
      console.log("TEST button pressed!");
      Alert.alert("Test", "TEST butonu çalışıyor, API çağrısı başlatılıyor...");

      // Test için Dilan Uzun'a (ID: 1) abonelik ekleyelim
      console.log("Calling test API...");
      const response = await fetch(
        "http://localhost:5196/api/Uye/test-abonelik/1",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API response status:", response.status);
      console.log("API response ok:", response.ok);

      if (response.ok) {
        const message = await response.text();
        console.log("Success message:", message);
        Alert.alert("Başarılı", message);
        await fetchMembers(); // Listeyi yenile
      } else {
        const error = await response.text();
        console.error("API error:", error);
        Alert.alert("Hata", error);
      }
    } catch (error) {
      console.error("Test subscription error:", error);
      Alert.alert("Hata", `Test abonelik oluşturulamadı: ${error}`);
    }
  };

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
  console.log("Is loading:", isLoading);
  console.log("=== RENDER DEBUG END ===");

  return (
    <View className="flex-1 bg-[#2A2C38]">
      <PageHeader title="Tüm Üyeler" showBackButton={true} />

      {/* Search and Filter */}
      <View className="px-4 py-3">
        <View className="flex-row items-center bg-[#3A4857] rounded-xl px-4 py-3 mb-3">
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <RNTextInput
            className="flex-1 text-white ml-3"
            placeholder="İsim veya telefon ara"
            placeholderTextColor="#9CA3AF"
            value={searchText}
            onChangeText={setSearchText}
          />
          <TouchableOpacity className="ml-3">
            <Ionicons name="options" size={20} color="#21BBD5" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Loading indicator */}
      {isLoading && (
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

      {/* Test Button */}
      <TouchableOpacity
        onPress={handleTestSubscription}
        className="absolute top-20 right-4 bg-blue-500 rounded-full p-3 shadow-lg z-10"
      >
        <Text className="text-white text-xs font-semibold">TEST</Text>
      </TouchableOpacity>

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
