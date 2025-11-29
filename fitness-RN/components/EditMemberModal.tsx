import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput as RNTextInput,
} from "react-native";
import { Text } from "@/components/Text";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import BirthDateInput from "@/components/BirthDateInput";
import { Ionicons } from "@expo/vector-icons";

interface Member {
  id?: number;
  name: string;
  phone: string;
  email?: string;
  package: string;
  birthDate?: string;
  gender?: string;
  emergencyContact?: string;
  notes?: string;
}

interface EditMemberModalProps {
  visible: boolean;
  member: Member | null;
  onClose: () => void;
  onSave: (memberData: Member) => void;
  onDelete?: (memberId: number) => void;
}

export default function EditMemberModal({
  visible,
  member,
  onClose,
  onSave,
  onDelete,
}: EditMemberModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedPackage, setSelectedPackage] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [notes, setNotes] = useState("");

  const packages = ["Fit Premium", "Standard", "Öğrenci"];
  const genders = ["Erkek", "Kadın"];

  useEffect(() => {
    if (member) {
      const nameParts = (member.name || "").split(" ");
      setFirstName(nameParts[0] || "");
      setLastName(nameParts.slice(1).join(" ") || "");
      setPhone(member.phone);
      setEmail(member.email || "");
      setSelectedPackage(member.package);
      setBirthDate(member.birthDate || "");
      setGender(member.gender || "");
      setEmergencyContact(member.emergencyContact || "");
      setNotes(member.notes || "");
    } else {
      // Yeni üye ekleme
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setSelectedPackage("Standard");
      setBirthDate("");
      setGender("");
      setEmergencyContact("");
      setNotes("");
    }
  }, [member]);

  const handleSave = useCallback(() => {
    const fullName = `${firstName.trim()} ${lastName.trim()}`;
    const memberData: Member = {
      id: member?.id,
      name: fullName,
      phone,
      email,
      package: selectedPackage,
      birthDate,
      gender,
      emergencyContact,
      notes,
    };
    onSave(memberData);
    onClose();
  }, [
    firstName,
    lastName,
    phone,
    email,
    selectedPackage,
    birthDate,
    gender,
    emergencyContact,
    notes,
    member,
    onSave,
    onClose,
  ]);

  const handleDelete = useCallback(() => {
    if (member?.id && onDelete) {
      onDelete(member.id);
      onClose();
    }
  }, [member, onDelete, onClose]);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View className="flex-1 bg-[#2A2C38]">
        {/* Header */}
        <View className="flex-row items-center justify-between p-6 border-b border-gray-600">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold">
            {member ? "Üye Düzenle" : "Yeni Üye Ekle"}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-[#21BBD5] text-lg font-bold">Kaydet</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6" showsVerticalScrollIndicator={false}>
          {/* Temel Bilgiler */}
          <View className="mb-6">
            <Text className="text-white text-lg font-bold mb-4">
              Temel Bilgiler
            </Text>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">Ad</Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="Üye adı"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Soyad
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Üye soyadı"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <PhoneNumberInput
              value={phone}
              onChangeText={setPhone}
              label="Telefon"
              showIcon={true}
            />

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                Cinsiyet
              </Text>
              <View className="flex-row bg-[#3A4857] rounded-xl p-1">
                {genders.map((g) => (
                  <TouchableOpacity
                    key={g}
                    className={`flex-1 py-3 rounded-lg ${
                      gender === g ? "bg-[#21BBD5]" : "bg-transparent"
                    }`}
                    onPress={() => setGender(g)}
                  >
                    <Text
                      className={`text-center font-medium ${
                        gender === g ? "text-white" : "text-gray-400"
                      }`}
                    >
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-white text-base font-medium mb-2">
                E-mail
              </Text>
              <RNTextInput
                className="bg-[#3A4857] text-white p-4 rounded-xl"
                value={email}
                onChangeText={setEmail}
                placeholder="ornek@email.com"
                keyboardType="email-address"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <BirthDateInput
              value={birthDate}
              onChangeText={setBirthDate}
              label="Doğum Tarihi"
              placeholder="GG.AA.YYYY"
            />
          </View>

          {/* Paket Seçimi */}
          <View className="mb-6">
            <Text className="text-white text-lg font-bold mb-4">
              Paket Bilgileri
            </Text>
            <View className="bg-[#3A4857] rounded-xl p-2">
              {packages.map((pkg) => (
                <TouchableOpacity
                  key={pkg}
                  className={`p-3 rounded-lg mb-1 ${
                    selectedPackage === pkg ? "bg-[#21BBD5]" : "bg-transparent"
                  }`}
                  onPress={() => setSelectedPackage(pkg)}
                >
                  <Text
                    className={`text-center font-medium ${
                      selectedPackage === pkg ? "text-white" : "text-gray-400"
                    }`}
                  >
                    {pkg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Acil Durum İletişim */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Acil Durum İletişim
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={emergencyContact}
              onChangeText={setEmergencyContact}
              placeholder="Acil durum telefon"
              keyboardType="phone-pad"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Notlar */}
          <View className="mb-6">
            <Text className="text-white text-base font-medium mb-2">
              Notlar
            </Text>
            <RNTextInput
              className="bg-[#3A4857] text-white p-4 rounded-xl"
              value={notes}
              onChangeText={setNotes}
              placeholder="Özel notlar..."
              multiline
              numberOfLines={3}
              placeholderTextColor="#9CA3AF"
              style={{ textAlignVertical: "top" }}
            />
          </View>

          {/* Delete Button - only show if editing existing member */}
          {member && onDelete && (
            <TouchableOpacity
              className="bg-red-500 rounded-xl py-4 mb-6"
              onPress={handleDelete}
            >
              <Text className="text-white text-center font-semibold">
                Üyeyi Sil
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
