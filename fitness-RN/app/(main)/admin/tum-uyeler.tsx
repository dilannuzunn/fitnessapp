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
import { useMemberStorage, type Member } from "@/context/MemberStorageContext";

export default function TumUyelerScreen() {
  const [searchText, setSearchText] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const { members, addMember, updateMember, deleteMember } = useMemberStorage();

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
    console.log("Member saved:", memberData);
    
    if (memberData.id) {
      // Mevcut üyeyi güncelle
      updateMember(memberData.id, memberData);
    } else {
      // Yeni üye ekle
      addMember(memberData);
    }
    
    // Modal'ı kapat
    handleCloseModal();
  }, [addMember, updateMember, handleCloseModal]);

  const handleDeleteMember = useCallback((memberId: number) => {
    console.log("Member deleted:", memberId);
    deleteMember(memberId);
    // Modal'ı kapat
    handleCloseModal();
  }, [deleteMember, handleCloseModal]);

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
