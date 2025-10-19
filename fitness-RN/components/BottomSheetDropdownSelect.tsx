import { Text } from "@/components/shared/Text";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Animated,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface BottomSheetDropdownProps {
  options: string[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

export default function BottomSheetDropdown({
  options,
  selectedValue,
  onValueChange,
  placeholder = "Seçiniz",
}: BottomSheetDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const slideAnim = useState(new Animated.Value(300))[0];
  const insets = useSafeAreaInsets();

  const openSheet = () => {
    setIsOpen(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const closeSheet = () => {
    Animated.timing(slideAnim, {
      toValue: 300,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setIsOpen(false));
  };

  return (
    <>
      <TouchableOpacity
        className="flex-row items-center px-3 py-2 rounded-lg border border-gray-200 bg-white"
        onPress={openSheet}
      >
        <Text variant="medium" className="text-sm text-gray-700 mr-1">
          {selectedValue || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color="#374151" />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={closeSheet}
      >
        <TouchableWithoutFeedback onPress={closeSheet}>
          <View className="flex-1 bg-black/30">
            <TouchableWithoutFeedback>
              <Animated.View
                style={{
                  transform: [{ translateY: slideAnim }],
                }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl"
              >
                <View className="py-4">
                  {/* Handle bar */}
                  <View className="w-12 h-1 bg-gray-300 rounded-full self-center mb-4" />

                  <Text
                    variant="bold"
                    className="text-lg text-gray-800 px-4 mb-2"
                  >
                    Yıl Seçin
                  </Text>

                  {options.map((option, index) => (
                    <TouchableOpacity
                      key={option}
                      className="px-4 py-4"
                      onPress={() => {
                        onValueChange(option);
                        closeSheet();
                      }}
                    >
                      <View className="flex-row items-center justify-between">
                        <Text
                          variant={
                            selectedValue === option ? "bold" : "regular"
                          }
                          className={`text-base ${
                            selectedValue === option
                              ? "text-[#2496D4]"
                              : "text-gray-700"
                          }`}
                        >
                          {option}
                        </Text>
                        {selectedValue === option && (
                          <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color="#2496D4"
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  ))}

                  <View style={{ height: insets.bottom + 20 }} />
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}
