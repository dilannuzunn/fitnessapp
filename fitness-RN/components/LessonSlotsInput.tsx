import React from "react";
import { View } from "react-native";
import { Text } from "@/components/Text";
import DateInput from "@/components/DateInput";
import TimeInput from "@/components/TimeInput";

interface LessonSlot {
  date: string;
  time: string;
}

interface LessonSlotsInputProps {
  monthlyHours: number;
  lessonSlots: LessonSlot[];
  onSlotsChange: (slots: LessonSlot[]) => void;
}

export default function LessonSlotsInput({
  monthlyHours,
  lessonSlots,
  onSlotsChange,
}: LessonSlotsInputProps) {
  if (monthlyHours <= 0) {
    return null;
  }

  const handleSlotChange = (
    index: number,
    field: "date" | "time",
    value: string
  ) => {
    const updatedSlots = [...lessonSlots];

    // Ensure we have enough slots
    while (updatedSlots.length < monthlyHours) {
      updatedSlots.push({ date: "", time: "" });
    }

    updatedSlots[index][field] = value;
    onSlotsChange(updatedSlots);
  };

  return (
    <View className="mb-6 p-4 bg-[#21BBD5]/10 rounded-lg border border-[#21BBD5]/30">
      <Text className="text-white text-lg font-bold mb-4">
        Ders Saatleri ({monthlyHours} saat)
      </Text>
      <Text className="text-gray-400 text-sm mb-4">
        {monthlyHours} saatlik ders zamanlarını belirtiniz
      </Text>

      {Array.from({ length: monthlyHours }).map((_, index) => (
        <View key={index} className="mb-4 pb-4 border-b border-[#3A4857]">
          <Text className="text-white text-base font-semibold mb-3">
            {index + 1}. Ders
          </Text>

          {/* Date and Time side by side */}
          <View className="flex-row gap-3">
            <View className="flex-1">
              <DateInput
                value={lessonSlots[index]?.date || ""}
                onChangeText={(value) => handleSlotChange(index, "date", value)}
                label="Tarih"
                placeholder="GG.AA.YYYY"
                maxDate={false}
              />
            </View>

            <View className="flex-1">
              <TimeInput
                value={lessonSlots[index]?.time || ""}
                onChangeText={(value) => handleSlotChange(index, "time", value)}
                label="Saat"
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
