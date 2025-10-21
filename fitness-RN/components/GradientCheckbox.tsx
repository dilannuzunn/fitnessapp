import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ColorValue, TouchableOpacity, View, ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";

interface GradientCheckboxProps {
  checked: boolean;
  onPress: () => void;
  size?: number;
  disabled?: boolean;
  style?: ViewStyle;
  gradientColors?: readonly [ColorValue, ColorValue, ...ColorValue[]];
}

const GradientCheckbox: React.FC<GradientCheckboxProps> = ({
  checked,
  onPress,
  size = 24,
  disabled = false,
  style,
  gradientColors = ["#75D2E6", "#24A8C5"] as const,
}) => {
  const iconSize = 20;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={[style, { opacity: disabled ? 0.5 : 1 }]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      {checked ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: size,
            height: size,
            borderRadius: 4,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
            <Path
              d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
              fill="white"
              strokeWidth={1}
              stroke="white"
            />
          </Svg>
        </LinearGradient>
      ) : (
        <View
          style={{
            width: size,
            height: size,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: disabled ? "#E5E7EB" : "#D1D5DB",
            backgroundColor: disabled ? "#F9FAFB" : "white",
          }}
        />
      )}
    </TouchableOpacity>
  );
};

export default GradientCheckbox;
