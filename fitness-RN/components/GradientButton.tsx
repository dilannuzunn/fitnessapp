import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Platform,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  Text as RNText,
} from "react-native";
import { Colors } from "../constants/Colors";

interface GradientButtonProps extends TouchableOpacityProps {
  title?: string;
  size?: "sm" | "md" | "lg";
  textColor?: string;
  borderRadius?: number;
  loading?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

export default function GradientButton({
  title,
  size = "md",
  textColor = "white",
  borderRadius = 15,
  loading = false,
  fullWidth = true,
  style,
  className,
  activeOpacity = 0.8,
  disabled,
  children,
  ...props
}: GradientButtonProps) {
  const gradientColors = [
    Colors.gradients.blueGradientButton.start,
    Colors.gradients.blueGradientButton.end,
  ] as const;

  const sizeStyles = {
    sm: { classes: "py-2 px-4", height: 40 },
    md: { classes: "py-4 px-6", height: 56 },
    lg: { classes: "py-4 px-6", height: 56 },
  };

  const textSizeStyles = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-lg",
  };

  const currentSizeStyle = sizeStyles[size];

  return (
    <TouchableOpacity
      className={`shadow-lg overflow-hidden ${fullWidth ? "w-full" : ""} ${
        className || ""
      }`}
      style={[{ borderRadius, opacity: disabled || loading ? 0.5 : 1 }, style]}
      activeOpacity={disabled || loading ? 1 : activeOpacity}
      disabled={disabled || loading}
      {...props}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className={currentSizeStyle.classes}
        style={{ height: currentSizeStyle.height }}
      >
        {children ? (
          <View className="flex-1 items-center justify-center">{children}</View>
        ) : (
          <View className="flex-1 items-center justify-center">
            <RNText
              style={[
                {
                  color: textColor,
                  textAlign: "center",
                  fontWeight: "600",
                  ...(Platform.OS === "android"
                    ? { textAlignVertical: "center" }
                    : {}),
                },
                size === "sm" ? { fontSize: 14 } : { fontSize: 18 },
                loading ? { opacity: 0 } : {},
              ]}
            >
              {title}
            </RNText>
          </View>
        )}

        {loading && (
          <View className="absolute inset-0 items-center justify-center">
            <RNText style={{ color: textColor, fontWeight: "600" }}>⏳</RNText>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}
