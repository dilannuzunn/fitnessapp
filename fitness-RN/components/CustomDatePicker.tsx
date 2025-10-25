// import { useCommonTranslations } from "@/localization"; // localization modülü mevcut değil
// import dayjs from "dayjs"; // dayjs paketi yok
// import "dayjs/locale/tr";
// import { Calendar, ChevronDown } from "lucide-react-native"; // lucide-react-native paketi yok
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, ScrollView, TouchableOpacity, View } from "react-native";
import { Text } from "./Text";

interface CustomDatePickerProps {
  value?: string;
  onChange?: (date: string) => void;
  placeholder?: string;
  label?: string;
}

export const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  value,
  onChange,
  placeholder,
  label,
}) => {
  const [show, setShow] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    value ? new Date(value) : new Date()
  );

  const months = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];
  const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  const cancelText = "İptal";
  const okText = "Tamam";
  const placeholderText = placeholder || "Tarih seçin";

  const years = Array.from({ length: 76 }, (_, i) => 2025 - i);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return firstDay === 0 ? 6 : firstDay - 1;
  };

  const daysInMonth = getDaysInMonth(selectedDate);
  const firstDayOfMonth = getFirstDayOfMonth(selectedDate);
  const startDay = firstDayOfMonth;

  const handleSelectDay = (day: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(day);
    setSelectedDate(newDate);
    onChange?.(newDate.toISOString().split('T')[0]);
    setShow(false);
  };

  const handleYearSelect = (year: number) => {
    const newDate = new Date(selectedDate);
    newDate.setFullYear(year);
    setSelectedDate(newDate);
    setShowYearDropdown(false);
  };

  const handleMonthSelect = (monthIndex: number) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(monthIndex);
    setSelectedDate(newDate);
    setShowMonthDropdown(false);
  };

  const calendarDays = [];
  const prevMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1);
  const prevMonthDays = getDaysInMonth(prevMonth);

  for (let i = startDay - 1; i >= 0; i--) {
    calendarDays.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      isPrevMonth: true,
    });
  }

  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: true,
      isPrevMonth: false,
    });
  }

  const remainingDays = 42 - calendarDays.length;
  for (let i = 1; i <= remainingDays; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: false,
      isPrevMonth: false,
    });
  }

  return (
    <>
      {label && (
        <Text variant="medium" className="text-gray-600 text-sm mb-2">
          {label}
        </Text>
      )}

      <TouchableOpacity
        onPress={() => setShow(true)}
        className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex-row justify-between items-center"
        activeOpacity={0.7}
      >
        <Text className={value ? "text-gray-900" : "text-gray-400"}>
          {value ? new Date(value).toLocaleDateString('tr-TR') : placeholderText}
        </Text>
        <Ionicons name="calendar-outline" size={20} color="#6B7280" />
      </TouchableOpacity>

      <Modal
        visible={show}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => {
          setShow(false);
          setShowYearDropdown(false);
          setShowMonthDropdown(false);
        }}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.3)",
          }}
        >
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
              width: "85%",
              maxWidth: 340,
            }}
          >
            {/* Yıl & Ay dropdownları */}
            <View className="flex-row justify-between items-center mb-5">
              {/* Yıl */}
              <View style={{ flex: 1, marginRight: 10, position: "relative" }}>
                <TouchableOpacity
                  onPress={() => {
                    setShowYearDropdown(!showYearDropdown);
                    setShowMonthDropdown(false);
                  }}
                  className="flex-row items-center bg-gray-50 px-4 py-3 rounded-lg justify-center"
                >
                  <Text className="text-gray-700 font-medium mr-2">
                    {selectedDate.getFullYear()}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#6B7280" />
                </TouchableOpacity>

                {showYearDropdown && (
                  <View
                    style={{
                      position: "absolute",
                      top: 50,
                      left: 0,
                      right: 0,
                      backgroundColor: "white",
                      borderWidth: 1,
                      borderColor: "#e5e7eb",
                      borderRadius: 8,
                      maxHeight: 250,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                      elevation: 3,
                      zIndex: 1000,
                    }}
                  >
                    <ScrollView nestedScrollEnabled>
                      {years.map((year) => (
                        <TouchableOpacity
                          key={year}
                          onPress={() => handleYearSelect(year)}
                          style={{
                            paddingVertical: 12,
                            paddingHorizontal: 16,
                            backgroundColor:
                              year === selectedDate.getFullYear()
                                ? "#eff6ff"
                                : "white",
                          }}
                        >
                          <Text
                            style={{
                              textAlign: "center",
                              color:
                                year === selectedDate.getFullYear()
                                  ? "#2563eb"
                                  : "#374151",
                              fontWeight:
                                year === selectedDate.getFullYear() ? "600" : "400",
                            }}
                          >
                            {year}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              {/* Ay */}
              <View style={{ flex: 1, marginLeft: 10, position: "relative" }}>
                <TouchableOpacity
                  onPress={() => {
                    setShowMonthDropdown(!showMonthDropdown);
                    setShowYearDropdown(false);
                  }}
                  className="flex-row items-center bg-gray-50 px-4 py-3 rounded-lg justify-center"
                >
                  <Text className="text-gray-700 font-medium mr-2">
                    {months[selectedDate.getMonth()]}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#6B7280" />
                </TouchableOpacity>

                {showMonthDropdown && (
                  <View
                    style={{
                      position: "absolute",
                      top: 50,
                      left: 0,
                      right: 0,
                      backgroundColor: "white",
                      borderWidth: 1,
                      borderColor: "#e5e7eb",
                      borderRadius: 8,
                      maxHeight: 250,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                      elevation: 3,
                      zIndex: 1000,
                    }}
                  >
                    <ScrollView nestedScrollEnabled>
                      {months.map((month, index) => (
                        <TouchableOpacity
                          key={month}
                          onPress={() => handleMonthSelect(index)}
                          style={{
                            paddingVertical: 12,
                            paddingHorizontal: 16,
                            backgroundColor:
                              index === selectedDate.getMonth()
                                ? "#eff6ff"
                                : "white",
                          }}
                        >
                          <Text
                            style={{
                              textAlign: "center",
                              color:
                                index === selectedDate.getMonth()
                                  ? "#2563eb"
                                  : "#374151",
                              fontWeight:
                                index === selectedDate.getMonth() ? "600" : "400",
                            }}
                          >
                            {month}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            </View>

            {/* Gün isimleri */}
            <View className="flex-row justify-around mb-3">
              {weekdays.map((day) => (
                <View key={day} className="flex-1 items-center">
                  <Text className="text-gray-500 text-xs font-medium">
                    {day}
                  </Text>
                </View>
              ))}
            </View>

            {/* Takvim günleri */}
            <View className="flex-wrap flex-row">
              {calendarDays.map((item, index) => {
                const isSelected =
                  item.isCurrentMonth && item.day === selectedDate.getDate();
                const today = new Date();
                const isToday =
                  item.isCurrentMonth &&
                  item.day === today.getDate() &&
                  selectedDate.getMonth() === today.getMonth() &&
                  selectedDate.getFullYear() === today.getFullYear();

                return (
                  <View key={index} className="w-[14.28%] aspect-square p-0.5">
                    <TouchableOpacity
                      onPress={() => {
                        if (item.isCurrentMonth) {
                          handleSelectDay(item.day);
                        }
                      }}
                      disabled={!item.isCurrentMonth}
                      className={`
                        flex-1 items-center justify-center rounded-full
                        ${isSelected ? "bg-cyan-400" : ""}
                        ${
                          isToday && !isSelected ? "border border-cyan-400" : ""
                        }
                      `}
                    >
                      <Text
                        className={`
                          text-sm
                          ${!item.isCurrentMonth ? "text-gray-300" : ""}
                          ${
                            item.isCurrentMonth && !isSelected
                              ? "text-gray-700"
                              : ""
                          }
                          ${isSelected ? "text-white font-medium" : ""}
                          ${
                            isToday && !isSelected
                              ? "text-cyan-500 font-medium"
                              : ""
                          }
                        `}
                      >
                        {item.day}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>

            {/* Footer butonları */}
            <View className="flex-row justify-end mt-4 pt-4 border-t border-gray-100">
              <TouchableOpacity
                onPress={() => {
                  setShow(false);
                  setShowYearDropdown(false);
                  setShowMonthDropdown(false);
                }}
                className="px-4 py-2 mr-2"
              >
                <Text className="text-gray-600">{cancelText}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onChange?.(selectedDate.toISOString().split('T')[0]);
                  setShow(false);
                  setShowYearDropdown(false);
                  setShowMonthDropdown(false);
                }}
                className="px-4 py-2 bg-[#04C3ED] rounded-lg"
              >
                <Text className="text-white font-medium">{okText}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};
