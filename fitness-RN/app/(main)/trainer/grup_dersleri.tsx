// app/(main)/trainer/grup-dersleri.tsx
import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity, Animated } from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";

interface GroupClass {
  id: string;
  name: string;
  time: string;
  date: string;
  capacity: number;
  currentStudents: number;
  description: string;
  participants: string[];
}

const AccordionItem = ({
  item,
  isExpanded,
  onToggle,
}: {
  item: GroupClass;
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const [animation] = useState(new Animated.Value(0));

  React.useEffect(() => {
    Animated.timing(animation, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  const heightInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, item.participants.length * 45 + 40],
  });

  const rotateInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const percentage = (item.currentStudents / item.capacity) * 100;
  const capacityStyle =
    percentage >= 90
      ? "text-red-500 bg-red-500/20"
      : percentage >= 70
      ? "text-yellow-500 bg-yellow-500/20"
      : "text-green-500 bg-green-500/20";

  return (
    <View className="bg-slate-700 rounded-2xl mb-4 overflow-hidden">
      <TouchableOpacity
        onPress={onToggle}
        className="p-5 flex-row justify-between items-center"
      >
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <Text className="text-white text-lg font-bold mr-3">
              {item.name}
            </Text>
            <View
              className={`px-2 py-1 rounded-xl ${capacityStyle.split(" ")[1]}`}
            >
              <Text
                className={`text-xs font-semibold ${
                  capacityStyle.split(" ")[0]
                }`}
              >
                {item.currentStudents}/{item.capacity}
              </Text>
            </View>
          </View>
          <Text className="text-gray-400 text-sm mb-2">
            {item.date} • {item.time}
          </Text>
          <Text className="text-gray-300 text-xs">{item.description}</Text>
        </View>
        <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
          <Ionicons name="chevron-down" size={24} color="#9CA3AF" />
        </Animated.View>
      </TouchableOpacity>

      <Animated.View style={{ height: heightInterpolate, overflow: "hidden" }}>
        <View className="bg-slate-800 px-5 pt-4 pb-5">
          <View className="flex-row items-center mb-3">
            <Ionicons name="people" size={16} color="#21BBD5" />
            <Text className="text-cyan-400 text-sm font-semibold ml-2">
              Katılan Öğrenciler
            </Text>
          </View>
          {item.participants.map((participant, index) => (
            <View
              key={index}
              className={`flex-row items-center py-2 ${
                index === item.participants.length - 1
                  ? ""
                  : "border-b border-slate-700"
              }`}
            >
              <View className="w-8 h-8 rounded-2xl bg-purple-500 items-center justify-center mr-3">
                <Text className="text-white text-xs font-bold">
                  {participant
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </Text>
              </View>
              <Text className="text-gray-300 text-sm">{participant}</Text>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
};

export default function GrupDersleriScreen() {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const groupClasses: GroupClass[] = [
    {
      id: "1",
      name: "Zumba",
      time: "18:00",
      date: "Bugün",
      capacity: 75,
      currentStudents: 58,
      description: "Ritim ve kardiyo odaklı eğlenceli ders.",
      participants: [
        "Gül Yılmaz",
        "Kerem Aksoy",
        "Mert Öztürk",
        "Şelin Aydın",
        "Can Demir",
      ],
    },
    {
      id: "2",
      name: "Yoga",
      time: "10:00",
      date: "Yarın",
      capacity: 73,
      currentStudents: 45,
      description: "Esneklik ve nefes çalışmaları.",
      participants: ["Ayşe Kaya", "Mehmet Şahin", "Fatma Yıldız", "Ali Çelik"],
    },
    {
      id: "3",
      name: "HIIT",
      time: "19:30",
      date: "Cuma",
      capacity: 83,
      currentStudents: 76,
      description: "Yüksek yoğunluklu interval antrenman.",
      participants: [
        "Emre Özkan",
        "Seda Arslan",
        "Burak Koç",
        "Zehra Aktaş",
        "Okan Bilgin",
        "Merve Sönmez",
      ],
    },
  ];

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  return (
    <View className="flex-1 bg-slate-800">
      <PageHeader
        title="Grup Dersleri"
        showBackButton={true}
        showMenuButton={false}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Stats Cards */}
        <View className="flex-row mx-6 mt-5 mb-5 justify-between">
          <View className="bg-slate-700 rounded-xl p-4 flex-1 mr-2">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-cyan-400 text-2xl font-bold">
                  {groupClasses.length}
                </Text>
                <Text className="text-gray-400 text-xs">Aktif Ders</Text>
              </View>
              <Ionicons name="fitness" size={24} color="#21BBD5" />
            </View>
          </View>

          <View className="bg-slate-700 rounded-xl p-4 flex-1 ml-2">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-green-500 text-2xl font-bold">
                  {groupClasses.reduce(
                    (total, cls) => total + cls.currentStudents,
                    0
                  )}
                </Text>
                <Text className="text-gray-400 text-xs">Toplam Katılımcı</Text>
              </View>
              <Ionicons name="people" size={24} color="#10B981" />
            </View>
          </View>
        </View>

        {/* Classes List */}
        <View className="mx-6 mb-24">
          <Text className="text-white text-lg font-semibold mb-4">
            Aktif Dersler
          </Text>
          {groupClasses.map((item) => (
            <AccordionItem
              key={item.id}
              item={item}
              isExpanded={expandedItems.has(item.id)}
              onToggle={() => toggleExpanded(item.id)}
            />
          ))}
        </View>
      </ScrollView>

      <RoleBasedBottomNav role="trainer" activeTab="classes" />
    </View>
  );
}
