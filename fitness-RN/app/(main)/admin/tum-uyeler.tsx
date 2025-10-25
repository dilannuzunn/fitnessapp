import React, { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput as RNTextInput,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import EditMemberModal from "@/components/EditMemberModal";
import MemberCard from "@/components/MemberCard";
import { Ionicons } from "@expo/vector-icons";

interface Member {
  id: number;
  name: string;
  phone: string;
  package: string;
  status: string;
  remainingDays: number;
  totalVisits: number;
  email?: string;
  birthDate?: string;
  gender?: string;
  emergencyContact?: string;
  notes?: string;
}

export default function TumUyelerScreen() {
  const [searchText, setSearchText] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const members: Member[] = [
    {
      id: 1,
      name: "Dilara Kahraman",
      phone: "0507 302 16 01",
      package: "Fit Premium",
      status: "Aktif",
      remainingDays: 92,
      totalVisits: 156,
    },
    {
      id: 2,
      name: "Mehmet Kaya",
      phone: "0532 111 22 33",
      package: "Standard",
      status: "Aktif",
      remainingDays: 47,
      totalVisits: 89,
    },
    {
      id: 3,
      name: "Ayşe Demir",
      phone: "0506 987 45 32",
      package: "Öğrenci",
      status: "Pasif",
      remainingDays: 12,
      totalVisits: 23,
    },
    {
      id: 4,
      name: "Can Yıldız",
      phone: "0555 222 11 00",
      package: "Fit Premium",
      status: "Aktif",
      remainingDays: 101,
      totalVisits: 201,
    },
    {
      id: 5,
      name: "Selin Özkan",
      phone: "0544 333 44 55",
      package: "Standard",
      status: "Aktif",
      remainingDays: 25,
      totalVisits: 8, // Yeni üye
    },
    {
      id: 6,
      name: "Ahmet Yılmaz",
      phone: "0533 666 77 88",
      package: "Öğrenci",
      status: "Pasif",
      remainingDays: 5,
      totalVisits: 45,
    },
    {
      id: 7,
      name: "Zeynep Kara",
      phone: "0505 999 11 22",
      package: "Fit Premium",
      status: "Aktif",
      remainingDays: 78,
      totalVisits: 3, // Yeni üye
    },
  ];

  const handleEditMember = useCallback((member: Member) => {
    setEditingMember(member);
    setShowEditModal(true);
  }, []);

  const handleAddMember = useCallback(() => {
    setEditingMember(null);
    setShowEditModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowEditModal(false);
    setEditingMember(null);
  }, []);

  const handleSaveMember = useCallback((memberData: any) => {
    // Burada API'ye kaydetme işlemi yapılacak
    console.log("Member saved:", memberData);
    // Üyeler listesini güncelle
    // setMembers(prev => memberData.id ? prev.map(m => m.id === memberData.id ? memberData : m) : [...prev, {...memberData, id: Date.now()}]);
  }, []);

  const handleDeleteMember = useCallback((memberId: number) => {
    // Burada API'den silme işlemi yapılacak
    console.log("Member deleted:", memberId);
    // Üyeler listesini güncelle
    // setMembers(prev => prev.filter(m => m.id !== memberId));
  }, []);

  // Filtrelenmiş üyeler listesi - sadece arama ile filtrele
  const filteredMembers = members.filter((member) => {
    return (
      member.name.toLowerCase().includes(searchText.toLowerCase()) ||
      member.phone.toLowerCase().includes(searchText.toLowerCase())
    );
  });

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
      {/* Members List */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {filteredMembers.length > 0 ? (
          filteredMembers.map((member) => (
            <MemberCard
              key={member.id}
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
